import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

test('Executor reports unknown when the member helper is absent and gives the next action', (t) => {
  const home = mkdtempSync(join(tmpdir(), 'cstl-offline-'))
  t.after(() => {
    rmSync(home, { recursive: true, force: true })
    assert.equal(existsSync(home), false)
  })
  const cli = fileURLToPath(new URL('../src/cli.ts', import.meta.url))
  const r = spawnSync(
    process.execPath,
    ['--permission', '--allow-fs-read=*', '--allow-child-process', cli, 'oracle', 'executor', '--json'],
    {
      cwd: home,
      encoding: 'utf8',
      timeout: 15000,
      env: { HOME: home, PATH: home, CSTL_HOME: home },
    },
  )
  assert.ifError(r.error)
  assert.notEqual(r.status, null)
  assert.ok(r.stdout.trim(), r.stderr)
  const card = JSON.parse(r.stdout)
  assert.equal(card.domain, 'executor')
  assert.ok(Number.isFinite(Date.parse(card.observedAt)))
  assert.ok(card.owner)
  assert.ok(typeof card.next === 'string' && card.next.trim())
  assert.ok(
    card.observations.some(
      (x: { status: string; source: string; detail: string }) => x.status === 'unknown' && x.source && x.detail,
    ),
  )
})
