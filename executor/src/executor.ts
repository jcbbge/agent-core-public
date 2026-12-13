import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { runRead, requireThat, StudioError } from './io.ts'
import type { ReadPage } from './guide.ts'

const url = new URL('http://127.0.0.1:4788/mcp')
const gateway = 'tools["agent-core-skills"].org.packs'
const inspect =
  'const p=' +
  gateway +
  '; const c=await p.packs.discoverPacks({}); ' +
  'const counts=[]; for(const kind of ["skills","commands","tools","mcp"]){' +
  'const r=await p.primitives.discoverPrimitives({kind});counts.push({kind,revision:r.data?.revision,total:r.data?.total})} ' +
  'return {revision:c.data?.revision,packs:c.data?.packs.map(x=>x.id),counts}'
type Member = {
  read: ReadPage
  inventory: () => Promise<unknown>
  protocol: string | undefined
  reportedVersion: string | undefined
}

export async function withMember<T>(use: (member: Member) => Promise<T>): Promise<T> {
  // Use the existing host helper in memory. No credentials in requests to other origins,
  // child arguments, prompts, files, diagnostic errors, or CLI output.
  const unavailable = 'Executor member read unavailable. Check the existing local tunnel and member access.'
  const authorization = (
    await runRead(join(homedir(), '.local/bin/executor-mcp-auth'), ['--value'], 8000).catch(() => {
      throw new StudioError(unavailable)
    })
  ).trim()
  requireThat(/^Bearer [^\s]+$/.test(authorization), unavailable)
  const deadline = AbortSignal.timeout(30000)
  const transport = new StreamableHTTPClientTransport(url, {
    fetch: async (input, init) => {
      const target = input instanceof Request ? input.url : String(input)
      requireThat(target === url.href, unavailable)
      const headers = new Headers(init?.headers)
      headers.set('authorization', authorization)
      const timeout = init?.method === 'DELETE' ? AbortSignal.timeout(3000) : deadline
      const signal = init?.signal ? AbortSignal.any([init.signal, timeout]) : timeout
      return fetch(url, { ...init, headers, signal, redirect: 'error' })
    },
    reconnectionOptions: {
      maxRetries: 0,
      initialReconnectionDelay: 1000,
      maxReconnectionDelay: 1000,
      reconnectionDelayGrowFactor: 1,
    },
  })
  const client = new Client({ name: 'constellation-studio', version: '0.1.0' })
  // These are the only two programs sent to the server. No operator task or history.
  async function call(code: string) {
    const out = await client.callTool({ name: 'execute', arguments: { code } }, undefined, {
      timeout: 12000,
      signal: deadline,
    })
    requireThat(
      !out.isError && Array.isArray(out.content) && out.content.length === 1 && out.content[0].type === 'text',
      unavailable,
    )
    return JSON.parse(out.content[0].text)
  }
  try {
    await client.connect(transport, { timeout: 8000, signal: deadline })
    return await use({
      protocol: transport.protocolVersion,
      reportedVersion: client.getServerVersion()?.version,
      inventory: () => call(inspect),
      read: async (request) => {
        const envelope = await call(
          'return await ' + gateway + '.primitives.readPrimitive(' + JSON.stringify(request) + ')',
        )
        requireThat(
          envelope?.ok === true && envelope.data,
          'No matching guide at the gateway. Check const oracle executor.',
        )
        return envelope.data
      },
    })
  } catch (err) {
    if (err instanceof StudioError) throw err
    throw new StudioError(unavailable)
  } finally {
    try {
      if (transport.sessionId) await transport.terminateSession()
    } catch {
      throw new StudioError('Executor did not acknowledge session cleanup. Check the member connection.')
    } finally {
      await client.close().catch(() => {})
    }
  }
}
