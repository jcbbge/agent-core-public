import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test, type TestContext } from 'node:test'
import { fileURLToPath } from 'node:url'

const cli = fileURLToPath(new URL('../src/cli.ts', import.meta.url))
type Entry = { kind: string; id: string; description: string }
function offline(t: TestContext) {
  const dir = mkdtempSync(join(tmpdir(), 'cstl-catalog-'))
  t.after(() => {
    rmSync(dir, { recursive: true, force: true })
    assert.equal(existsSync(dir), false)
  })
  const bin = join(dir, '.local', 'bin')
  const marker = join(dir, 'member-invoked')
  mkdirSync(bin, { recursive: true })
  writeFileSync(join(bin, 'executor-mcp-auth'), '#!/bin/sh\necho invoked > "$HOME/member-invoked"\nexit 1\n', {
    mode: 0o700,
  })
  return (...args: string[]) => {
    const r = spawnSync(
      process.execPath,
      ['--permission', '--allow-fs-read=*', '--allow-child-process', cli, ...args, '--json'],
      {
        cwd: dir,
        encoding: 'utf8',
        timeout: 15000,
        env: { HOME: dir, PATH: bin, CSTL_HOME: dir },
      },
    )
    assert.ifError(r.error)
    assert.notEqual(r.status, null)
    assert.equal(existsSync(marker), false, 'catalog selection or invalid lookup invoked the member helper')
    return r
  }
}

test('the offline catalog has one identity per kind and ID and names its pinned revision', (t) => {
  const r = offline(t)('find')
  assert.equal(r.status, 0, r.stderr)
  const { items, revision }: { items: Entry[]; revision: string } = JSON.parse(r.stdout)
  assert.match(revision, /^[a-f0-9]{7,40}$/)
  assert.deepEqual([...new Set(items.map((x) => x.kind))].sort(), ['commands', 'mcp', 'skills', 'tools'])
  assert.equal(new Set(items.map((x) => x.kind + '/' + x.id)).size, items.length)
  assert.ok(items.every((x) => x.id && typeof x.description === 'string'))
  if (revision.startsWith('47fb58a') || revision.startsWith('d857266')) {
    assert.equal(items.length, 133)
    assert.equal(items.filter((x) => x.kind === 'skills').length, 95)
  }
})

test('finding a review method and two same-named resources needs no member access', (t) => {
  const run = offline(t)
  const search = (id: string): Entry[] => {
    const r = run('find', id)
    assert.equal(r.status, 0, r.stderr)
    return JSON.parse(r.stdout).items
  }
  assert.ok(search('simplicity-reviewer').some((x) => x.id === 'simplicity-reviewer' && x.kind === 'skills'))
  assert.deepEqual(
    search('debugging')
      .filter((x) => x.id === 'debugging')
      .map((x) => x.kind)
      .sort(),
    ['commands', 'skills'],
  )
})

test('missing or non-catalog guide references fail before member authentication', (t) => {
  const run = offline(t)
  for (const id of ['skills/bogus-unknown', 'skills/../skills/debugging', '../skills/debugging']) {
    assert.notEqual(run('guide', id).status, 0, id)
  }
})
