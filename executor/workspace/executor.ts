import { createExecutor, definePlugin, Tenant, tool, ToolResult } from '@executor-js/sdk/core'
import { createExecutionEngine } from '@executor-js/execution/core'
import { makeQuickJsExecutor } from '@executor-js/runtime-quickjs'
import { Effect, Schema } from 'effect'
import { files, literal, outline, pattern } from './search.ts'
import { graph, meaning, php } from './indexes.ts'
import { navigator } from './bigfile.ts'
import { ensure, Scope, SourceError } from './scope.ts'

export const maxCode = 16 * 1024
const decline = () => Effect.succeed({ action: 'decline' as const })
const bigFile = Schema.Struct({
  file: Schema.String,
  op: Schema.Literals(['load', 'stats', 'symbols', 'context', 'slice', 'grep', 'peek']),
  query: Schema.optional(Schema.String),
  symbol: Schema.optional(Schema.String),
  line: Schema.optional(Schema.Int),
  start: Schema.optional(Schema.Int),
  end: Schema.optional(Schema.Int),
})

function localSource(scope: Scope) {
  const navigate = navigator(scope)
  let remaining = 24,
    indexes = 2
  function call(run: () => unknown) {
    return Effect.sync(() => {
      try {
        ensure(--remaining >= 0, 'Use at most 24 source calls per program.')
        const data = run()
        ensure(
          Buffer.byteLength(JSON.stringify(data)) <= 32 * 1024,
          'Result exceeds 32 KiB. Narrow the query or line range.',
        )
        return ToolResult.ok(data)
      } catch (error) {
        return ToolResult.fail({
          code: 'source_unavailable',
          message:
            error instanceof SourceError
              ? error.message
              : 'Could not read this source. Check its location, encoding and format.',
        })
      }
    })
  }
  function action<S extends Schema.Decoder<unknown>>(
    name: string,
    description: string,
    schema: S,
    read: (input: S['Type']) => unknown,
  ) {
    const decode = Schema.decodeUnknownSync(schema)
    return tool({
      name,
      description,
      inputSchema: Schema.toStandardSchemaV1(Schema.toStandardJSONSchemaV1(schema)),
      execute: (input) =>
        call(() => {
          if (name === 'graph' || name === 'meaning' || name === 'php')
            ensure(--indexes >= 0, 'Use at most two temporary indexes per program.')
          return read(decode(input, { onExcessProperty: 'error' }))
        }),
    })
  }
  const query = Schema.String,
    file = Schema.String,
    list = Schema.Array(file)
  const plugin = definePlugin(() => ({
    id: 'studio-source' as const,
    storage: () => ({}),
    staticIntegrations: () => [
      {
        id: 'source',
        kind: 'control' as const,
        name: 'Studio source',
        tools: [
          action(
            'bigfile',
            'Navigate a PHP, JS, TS or TSX file in the current Git directory. load/stats, symbols(query?), grep(query) literal, context(line), peek(symbol), slice(start,end). Lines are one-based and inclusive. Each program shares snapshots.',
            bigFile,
            navigate,
          ),
          action(
            'files',
            'Find source filenames by case-insensitive literal substring via fd. Returns up to 100 eligible paths.',
            Schema.Struct({ query }),
            (a) => files(scope, a.query),
          ),
          action(
            'text',
            'Find exact text with ripgrep in a source file or this directory. Returns matching lines with excerpts.',
            Schema.Struct({ query, file: Schema.optional(file) }),
            (a) => literal(scope, a),
          ),
          action(
            'pattern',
            'Find structural matches in a file with ast-grep. For example bill($X).',
            Schema.Struct({ file, pattern: query }),
            (a) => pattern(scope, a),
          ),
          action(
            'outline',
            'Read a compact Composto L0 outline of declarations. Confirm details with a source slice.',
            Schema.Struct({ file }),
            (a) => outline(scope, a.file),
          ),
          action(
            'graph',
            'Coraline definitions, callers or callees within 1–32 selected files, 2 MiB total. Temporary index. Relations require an exact symbol.',
            Schema.Struct({
              files: list,
              query,
              relation: Schema.optional(Schema.Literals(['definition', 'callers', 'callees'])),
            }),
            (a) => graph(scope, a),
          ),
          action(
            'meaning',
            'Rank code by meaning with offline ColGrep in 1–32 selected files, 2 MiB total. Temporary index. Verify hits in source.',
            Schema.Struct({ files: list, query }),
            (a) => meaning(scope, a),
          ),
          action(
            'php',
            'Find references to a PHP member with Phpactor in 1–32 PHP files, 2 MiB total. No project autoloader. Temporary index.',
            Schema.Struct({ files: list, className: query, member: query }),
            (a) => php(scope, a),
          ),
        ],
      },
    ],
  }))
  return plugin()
}

// A fresh in-memory tenant and a fresh QuickJS runtime per request. No default
// control tools, remote connections, approval grants, host imports or fallback.
export async function execute(code: string) {
  ensure(
    typeof code === 'string' && code.trim() && Buffer.byteLength(code) <= maxCode,
    'Provide a program on stdin, up to 16 KiB.',
  )
  const source = localSource(new Scope())
  return Effect.runPromise(
    Effect.scoped(
      Effect.gen(function* () {
        const executor = yield* createExecutor({
          tenant: Tenant.make('studio'),
          plugins: [source] as const,
          onElicitation: decline,
        })
        yield* Effect.addFinalizer(() => executor.close().pipe(Effect.ignore))
        const engine = createExecutionEngine({
          executor,
          codeExecutor: makeQuickJsExecutor({
            timeoutMs: 7500,
            memoryLimitBytes: 32 * 1024 * 1024,
            maxStackSizeBytes: 512 * 1024,
          }),
        })
        yield* Effect.addFinalizer(() => engine.shutdown)
        const reply = yield* engine.execute(code, { onElicitation: decline })
        ensure(
          !reply.error,
          'Executor could not complete the program. Check syntax, tool arguments and time limits.',
        )
        const result = JSON.stringify({ runtime: 'executor', result: reply.result ?? null })
        ensure(
          Buffer.byteLength(result) <= 48 * 1024,
          'Program result exceeds 48 KiB. Return fewer fields or smaller excerpts.',
        )
        return result
      }),
    ),
  )
}
