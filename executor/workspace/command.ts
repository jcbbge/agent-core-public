import { execute, maxCode } from './executor.ts'
import { ensure, SourceError } from './scope.ts'

function problem(error: unknown) {
  return JSON.stringify({
    status: 'unknown',
    reason:
      error instanceof SourceError
        ? error.message
        : 'Local Executor unavailable. Check the Git directory and the Studio workspace installation.',
  })
}
// Optional transport for an existing stdio client. No listener, identity, workspace override or separate store.
async function stdio() {
  const { Server } = await import('@modelcontextprotocol/sdk/server/index.js')
  const { StdioServerTransport } = await import('@modelcontextprotocol/sdk/server/stdio.js')
  const { CallToolRequestSchema, ListToolsRequestSchema } = await import('@modelcontextprotocol/sdk/types.js')
  const server = new Server({ name: 'studio-source', version: '0.1.0' }, { capabilities: { tools: {} } })
  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: [
      {
        name: 'execute',
        description:
          'Local Executor code mode for this Git directory. Return await tools.search({query:"source"}) or tools.describe.tool({path:"source.bigfile"}). No shell, network, file writes or workspace switching.',
        inputSchema: {
          type: 'object',
          properties: { code: { type: 'string', maxLength: maxCode } },
          required: ['code'],
          additionalProperties: false,
        },
        annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
      },
    ],
  }))
  let busy = false
  server.setRequestHandler(CallToolRequestSchema, async ({ params }) => {
    const args = params.arguments
    if (busy || params.name !== 'execute' || typeof args?.code !== 'string' || Object.keys(args).length !== 1)
      return { isError: true, content: [{ type: 'text', text: 'Use one execute({code}) request at a time.' }] }
    busy = true
    try {
      return { content: [{ type: 'text', text: await execute(args.code) }] }
    } catch (error) {
      return { isError: true, content: [{ type: 'text', text: problem(error) }] }
    } finally {
      busy = false
    }
  })
  await server.connect(new StdioServerTransport())
}

async function stdin() {
  let program = ''
  process.stdin.setEncoding('utf8')
  for await (const chunk of process.stdin) {
    program += chunk
    ensure(Buffer.byteLength(program) <= maxCode, 'Provide a program of at most 16 KiB.')
  }
  return program
}

export async function codeCommand(argv: string[]) {
  if (argv.length === 1 && argv[0] === '--mcp') return stdio()
  try {
    ensure(argv.length === 1 && argv[0] === '--json', 'Use const code --json with a program on stdin.')
    console.log(await execute(await stdin()))
  } catch (error) {
    console.log(problem(error))
    process.exitCode = 2
  }
}
