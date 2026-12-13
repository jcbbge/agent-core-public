import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test, type TestContext } from 'node:test'
import { fileURLToPath } from 'node:url'

const cli = fileURLToPath(new URL('../src/cli.ts', import.meta.url))
function invoice(t: TestContext) {
  const home = mkdtempSync(join(tmpdir(), 'cstl-effort-'))
  t.after(() => {
    rmSync(home, { recursive: true, force: true })
    assert.equal(existsSync(home), false)
  })
  return (effort: string, ...extra: string[]) => {
    const r = spawnSync(process.execPath, [cli, 'pack', 'invoice', '--effort', effort, ...extra, '--json'], {
      cwd: home,
      encoding: 'utf8',
      timeout: 15000,
      env: { HOME: home, PATH: home, CSTL_HOME: home },
    })
    assert.ifError(r.error)
    assert.notEqual(r.status, null, r.stderr)
    return r
  }
}

test('independent discipline choices preserve the overall effort and untreated disciplines', (t) => {
  const run = invoice(t)
  const r = run('focused', '--discipline', 'backend=deep', '--discipline', 'ux=light')
  assert.equal(r.status, 0, r.stderr)
  const card = JSON.parse(r.stdout)
  assert.equal(card.effort, 'focused')
  assert.deepEqual(card.disciplines, { backend: 'deep', ux: 'light', ui: 'focused', api: 'focused' })
  const fresh = run('focused')
  assert.equal(fresh.status, 0, fresh.stderr)
  assert.deepEqual(JSON.parse(fresh.stdout).disciplines, {
    backend: 'focused',
    ux: 'focused',
    ui: 'focused',
    api: 'focused',
  })
})

test('malformed or duplicate discipline overrides and unsupported effort fail explicitly', (t) => {
  const run = invoice(t)
  for (const args of [
    ['--discipline', 'ux=deep', '--discipline', 'ux=light'],
    ['--discipline', '=deep'],
    ['--discipline', 'api='],
    ['--discipline', 'ux'],
    ['--discipline', 'backend=very-deep'],
    ['--discipline', 'absent=light'],
    ['--discipline'],
  ])
    assert.notEqual(run('focused', ...args).status, 0, args.join(' '))
  assert.notEqual(run('missing', '--discipline', 'ux=light').status, 0)
})
