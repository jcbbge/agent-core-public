import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { test } from 'node:test'
import { readGuide } from '../src/guide.ts'

// Embedded bytes from the pinned Agent Core tree. No checkout, MCP client or member credential at runtime.
const revision = 'd857266558d608f27d4f48ee4672e1b8855817db'
const ref = 'mcp/circadian'
const text =
  '---\nname: circadian\ndescription: "Cross-session memory: recall at session start, store what a future session could not re-derive."\n---\n\n# MCP — circadian\n\nCross-session memory. Recall at session start, store what a future session could not re-derive\n(the directive\'s "Memory" section). Tools: `memory_view`, `memory_recall`, `memory_search`,\n`memory_read`, `memory_expand`, `memory_history`, `memory_status`, `memory_request_change`.\n\n| | |\n|---|---|\n| Transport | stdio |\n| Command | `bun <circadian>/src/serve.ts` |\n| Env | `CIRCADIAN_HOME` — the circadian checkout |\n'
const meta = {
  kind: 'mcp',
  id: 'circadian',
  revision,
  path: 'primitives/mcp/circadian/MCP.md',
  sha256: '8bc6d6279c4e3467a22de6d68d1d2fea1439de96f578b748db2cabf72013ad76',
  size: 574,
  encoding: 'utf8',
}
const whole = { ...meta, text, nextOffset: null, files: ['MCP.md'] }
const split = text.indexOf('—') + 1
const prefix = text.slice(0, split)
const second = Buffer.byteLength(prefix)
const first = { ...whole, text: prefix, nextOffset: second }
const last = { ...meta, text: text.slice(split), nextOffset: null }

test('a guide paged after a multi-byte character preserves the original bytes and pin', async () => {
  const offsets: number[] = []
  const result = await readGuide(ref, undefined, async (request) => {
    assert.equal(request.kind, meta.kind)
    assert.equal(request.id, meta.id)
    assert.equal(request.revision, revision)
    offsets.push(request.offset)
    assert.ok(offsets.length <= 2)
    return request.offset === 0 ? first : last
  })
  assert.deepEqual(offsets, [0, second])
  assert.notEqual(split, second)
  assert.equal(result.text, text)
  assert.equal(result.revision, revision)
  assert.equal(result.sha256, meta.sha256)
})

test('an explicitly indexed text file retains its exact relative path', async () => {
  const file = 'requirements.txt'
  const text = 'numpy>=1.24\nPillow>=10.0\n'
  const result = await readGuide('skills/claude-drawing', file, async (request) => {
    assert.deepEqual(request, { kind: 'skills', id: 'claude-drawing', revision, offset: 0, file })
    return {
      kind: 'skills',
      id: 'claude-drawing',
      revision,
      path: 'primitives/skills/claude-drawing/' + file,
      sha256: 'b33aa44f85c8328d9c34d37fe5ed9e1073c11fd2a11ac302d887167b2e0a3ba7',
      size: 25,
      encoding: 'utf8',
      text,
      nextOffset: null,
    }
  })
  assert.equal(result.text, text)
})

test('unknown, unindexed or escaping paths are refused without calling the reader', async () => {
  let calls = 0
  for (const [id, file] of [
    ['mcp/unknown', undefined],
    ['mcp/../mcp/circadian', undefined],
    [ref, 'other.md'],
    [ref, '../circadian/MCP.md'],
    [ref, './MCP.md'],
    [ref, '/MCP.md'],
  ] as const) {
    await assert.rejects(async () =>
      readGuide(id, file, async () => {
        calls++
        return whole
      }),
    )
  }
  assert.equal(calls, 0)
})

test('an entry must match its local pin even if the service supplies a digest for altered content', async () => {
  const altered = text.replace('memory', 'MEMORY')
  assert.equal(Buffer.byteLength(altered), meta.size)
  for (const changes of [
    { kind: 'skills' },
    { id: 'other' },
    { revision: 'f'.repeat(40) },
    { revision: '47fb58a64719949567f76ad25d44e7c6aa6ee982' },
    { path: 'primitives/mcp/circadian/other.md' },
    { encoding: 'base64' },
    { size: meta.size + 1 },
    { text: altered },
    { text: altered, sha256: createHash('sha256').update(altered).digest('hex') },
  ]) {
    await assert.rejects(
      async () => readGuide(ref, undefined, async () => ({ ...whole, ...changes })),
      JSON.stringify(Object.keys(changes)),
    )
  }
})

test('a later page must retain its identity, byte count and digest', async () => {
  for (const changes of [
    { id: 'wrong' },
    { path: 'foreign.md' },
    { revision: '0'.repeat(40) },
    { size: meta.size - 1 },
    { sha256: '0'.repeat(64) },
  ]) {
    await assert.rejects(async () =>
      readGuide(ref, undefined, async (r) => (r.offset === 0 ? first : { ...last, ...changes })),
    )
  }
})

test('incorrect byte offsets and loops are rejected before a repeated or invalid request', async () => {
  for (const nextOffset of [0, -1, split, second + 1]) {
    let calls = 0
    await assert.rejects(async () =>
      readGuide(ref, undefined, async () => (++calls === 1 ? { ...first, nextOffset } : last)),
    )
    assert.equal(calls, 1)
  }
  let calls = 0
  await assert.rejects(async () =>
    readGuide(ref, undefined, async () => {
      calls++
      if (calls > 2) throw new Error('repeated read')
      return calls === 1 ? first : { ...last, nextOffset: second }
    }),
  )
  assert.equal(calls, 2)
})
