import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir, userInfo } from 'node:os'
import { dirname, join, relative, resolve } from 'node:path'
import { ensure, type Scope, term } from './scope.ts'

type Inputs = { files: readonly string[] }
type Row = { file: string; name: string; line: number }
type Run = (bin: string, args: string[], extra?: Record<string, string>) => string
const account = userInfo().homedir
const cargo = join(account, '.cargo/bin')
const model = join(
  account,
  '.cache/huggingface/hub/models--lightonai--LateOn-Code-edge/snapshots/07ef20f406c86badca122464808f4cac2f6e4b25',
)
const ort = join(account, '.cache/colgrep/onnxruntime/1.23.0/cpu/libonnxruntime.dylib')

// These tools normally index everything in a working tree. Give each an
// empty project and an empty home containing only the caller's snapshots.
function isolated(scope: Scope, { files }: Inputs, search: (run: Run, home: string) => Row[]) {
  ensure(
    files.length > 0 && files.length <= 32 && new Set(files).size === files.length,
    'Name 1–32 distinct source files.',
  )
  const sources = files.map((file) => scope.load(file))
  ensure(sources.reduce((n, f) => n + f.bytes, 0) <= 2 * 1024 * 1024, 'Limit an indexed selection to 2 MiB.')
  const base = mkdtempSync(join(realpathSync.native(tmpdir()), 'studio-index-'))
  const project = join(base, 'project'),
    home = join(base, 'home')
  try {
    mkdirSync(home, { mode: 0o700 })
    mkdirSync(project, { mode: 0o700 })
    const run: Run = (bin, args, extra) => {
      const r = spawnSync(
        '/usr/bin/sandbox-exec',
        [
          '-D',
          'OUT=' + base,
          '-p',
          '(version 1)(allow default)(deny network*)(deny file-write*)(allow file-write* (subpath (param "OUT")) (literal "/dev/null") (literal "/dev/tty"))',
          bin,
          ...args,
        ],
        {
          cwd: project,
          input: '',
          encoding: 'utf8',
          maxBuffer: 2 * 1024 * 1024,
          timeout: 7500,
          killSignal: 'SIGKILL',
          env: {
            PATH: '/opt/homebrew/bin:/usr/bin:/bin',
            HOME: home,
            TMPDIR: base,
            LANG: 'en_US.UTF-8',
            LC_ALL: 'C',
            GIT_CONFIG_NOSYSTEM: '1',
            GIT_CONFIG_GLOBAL: '/dev/null',
            HF_HUB_OFFLINE: '1',
            TRANSFORMERS_OFFLINE: '1',
            RAYON_NUM_THREADS: '2',
            NO_COLOR: '1',
            DO_NOT_TRACK: '1',
            NO_UPDATE_NOTIFIER: '1',
            CI: '1',
            ...extra,
          },
        },
      )
      ensure(
        !r.error && r.status === 0,
        bin.split('/').pop() +
          ' could not complete this isolated lookup. Check local prerequisites or reduce the selection.',
      )
      return r.stdout
    }
    run('/opt/homebrew/bin/git', ['init', '-q', '--template='])
    for (const { file, text } of sources) {
      const path = join(project, file)
      mkdirSync(dirname(path), { recursive: true, mode: 0o700 })
      writeFileSync(path, text, { flag: 'wx', mode: 0o600 })
    }
    const selected = new Map(sources.map((file) => [file.file, file]))
    const matches = search(run, home).flatMap((row) => {
      const file = relative(project, resolve(project, row.file))
      const source = selected.get(file)
      if (!source || !Number.isSafeInteger(row.line) || row.line < 1) return []
      return [{ file, sha256: source.sha256, line: row.line, name: row.name.slice(0, 200) }]
    })
    return {
      matches: matches.slice(0, 50),
      selected: files.length,
      truncated: matches.length > 50,
      scope: 'selected files only',
    }
  } finally {
    rmSync(base, { recursive: true, force: true })
    ensure(!existsSync(base), 'Private index removal could not be verified.')
  }
}

type Node = {
  kind: string
  name: string
  id: string
  qualified_name?: string
  file_path: string
  start_line: number
}
export function graph(
  scope: Scope,
  input: Inputs & { query: string; relation?: 'definition' | 'callers' | 'callees' },
) {
  const query = term(input.query)
  ensure(!query.startsWith('-'), 'Use a symbol name.')
  return isolated(scope, input, (run) => {
    const bin = join(cargo, 'coraline')
    run(bin, ['init', '--no-hooks'])
    run(bin, ['index', '--quiet'])
    const found = JSON.parse(run(bin, ['query', query, '--json', '--limit', '51'])) as { node: Node }[]
    ensure(found.length <= 50, 'Narrow the graph query before selecting a symbol.')
    // Coraline creates import and export nodes with the same name as the declaration.
    const nodes = found.map((r) => r.node).filter((n) => n.kind !== 'import' && n.kind !== 'export')
    if (!input.relation || input.relation === 'definition') {
      return nodes.map((node) => ({ file: node.file_path, name: node.name, line: node.start_line }))
    }
    const exact = nodes.filter((node) => node.name === query || node.qualified_name === query)
    ensure(exact.length === 1, 'Relation lookup needs one exact symbol. Check the selection and spelling.')
    return JSON.parse(run(bin, [input.relation, exact[0].id, '--json', '--limit', '51'])) as Row[]
  })
}

export function meaning(scope: Scope, input: Inputs & { query: string }) {
  const query = term(input.query)
  ensure(
    !query.startsWith('-') && existsSync(ort) && existsSync(join(model, 'model_int8.onnx')),
    'Use a natural language query with the pinned local ColGrep model and ONNX runtime installed.',
  )
  return isolated(scope, input, (run) => {
    const raw = run(join(cargo, 'colgrep'), ['--json', '--model', model, '-k', '10', query], {
      ORT_DYLIB_PATH: ort,
    })
    return (JSON.parse(raw) as { unit: Row }[]).map((hit) => hit.unit)
  })
}

export function php(scope: Scope, input: Inputs & { className: string; member: string }) {
  const { className, member } = input
  ensure(
    input.files.every((f) => f.endsWith('.php')) &&
      /^[A-Za-z_\\][\w\\]{0,240}$/.test(className) &&
      /^[A-Za-z_]\w{0,160}$/.test(member),
    'Choose PHP files and a class and member name.',
  )
  return isolated(scope, input, (run, home) => {
    const config = join(home, '.config/phpactor')
    mkdirSync(config, { recursive: true, mode: 0o700 })
    writeFileSync(
      join(config, 'phpactor.json'),
      JSON.stringify({
        'composer.enable': false,
        'indexer.parallel_workers': 1,
        'indexer.stub_paths': [],
        'indexer.enabled_watchers': [],
      }),
      { mode: 0o600 },
    )
    const out = run(join(account, '.local/bin/phpactor'), [
      'references:member',
      '--no-interaction',
      '--dry-run',
      '--format=json',
      className,
      member,
    ])
    type FileRefs = { file: string; references: { line_no: number; reference: string }[] }
    return (JSON.parse(out).references as FileRefs[]).flatMap((f) =>
      f.references.map((r) => ({ file: f.file, line: r.line_no, name: r.reference })),
    )
  })
}
