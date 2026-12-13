import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { launcher, project, verifyExit } from './source-fixture.ts'

test('Source MCP executes a local program and returns only the requested method', async (t) => {
  const { repo, env, write } = project(t)
  const method = 'function receipt() {\n  return "recorded"\n}'
  write('receipt.ts', '// not part of the method\n' + method + '\n// unrelated')
  const transport = new StdioClientTransport({ command: launcher, args: ['code', '--mcp'], env, cwd: repo })
  const client = new Client({ name: 'studio-source-check', version: '1.0.0' })
  let pid: number | null = null
  try {
    const connecting = client.connect(transport, { timeout: 20000 })
    pid = transport.pid
    await connecting
    pid ??= transport.pid
    assert.ok(pid)
    t.diagnostic('Private stdio MCP server PID ' + pid)
    const code = 'return await tools.source.bigfile({file:"receipt.ts",op:"peek",symbol:"receipt"})'
    const reply = await client.callTool({ name: 'execute', arguments: { code } }, undefined, { timeout: 20000 })
    assert.ok(!reply.isError)
    assert.ok(Array.isArray(reply.content) && reply.content.length === 1 && reply.content[0].type === 'text')
    const text = reply.content[0].text
    assert.ok(!text.includes(repo))
    const { runtime, result } = JSON.parse(text)
    assert.equal(runtime, 'executor')
    assert.equal(result.ok, true)
    assert.equal(result.data.text.trim(), method)
  } finally {
    pid ??= transport.pid
    try {
      await client.close()
    } finally {
      await transport.close()
      if (pid) verifyExit(t, pid)
    }
  }
})
