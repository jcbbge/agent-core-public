import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test, type TestContext } from 'node:test'
import { fileURLToPath } from 'node:url'

const cli = fileURLToPath(new URL('../src/cli.ts', import.meta.url))
function selection(t: TestContext) {
  const dir = mkdtempSync(join(tmpdir(), 'cstl-pack-'))
  const marker = join(dir, 'called')
  t.after(() => {
    rmSync(dir, { recursive: true, force: true })
    assert.equal(existsSync(dir), false)
  })
  for (const name of ['rivet-unit', 'rex', 'git', 'rg', 'executor', 'codex', 'claude', 'pi', 'opencode']) {
    writeFileSync(join(dir, name), '#!/bin/sh\necho started > "$CALLED"\nexit 1\n', { mode: 0o700 })
  }
  return (...args: string[]) => {
    const r = spawnSync(process.execPath, [cli, ...args, '--json'], {
      cwd: dir,
      encoding: 'utf8',
      timeout: 15000,
      env: { HOME: dir, CSTL_HOME: dir, PATH: dir, CALLED: marker },
    })
    assert.ifError(r.error)
    assert.notEqual(r.status, null)
    assert.equal(existsSync(marker), false, 'selection ran a tool')
    return r
  }
}

test('the primitive inventory preserves each of the original nine categories exactly once', (t) => {
  const r = selection(t)('primitives')
  assert.equal(r.status, 0, r.stderr)
  const ids = JSON.parse(r.stdout).primitives.map((x: { id: string }) => x.id)
  assert.deepEqual(ids.sort(), [
    'commands',
    'directives',
    'hooks',
    'mcp',
    'plugins',
    'rules',
    'skills',
    'subagents',
    'tools',
  ])
})

test('each pack can select local effort without executing a capability', (t) => {
  const run = selection(t)
  for (const id of ['work', 'fix', 'sales']) {
    for (const effort of ['light', 'focused', 'deep']) {
      const r = run('pack', id, '--effort', effort)
      assert.equal(r.status, 0, r.stderr)
      const plan = JSON.parse(r.stdout)
      assert.equal(plan.id, id)
      assert.equal(plan.effort, effort)
      assert.ok(typeof plan.owner === 'string' && plan.owner.trim())
      for (const field of ['resources', 'boundaries', 'evidence']) {
        const values = plan[field]
        assert.ok(Array.isArray(values))
        if (field !== 'resources' || effort !== 'light')
          assert.ok(values.length, `${id} ${effort} missing ${field}`)
        assert.ok(values.every((v) => typeof v === 'string' && v.trim()))
      }
    }
  }
})

test('unknown packs and unsupported effort cannot silently choose defaults', (t) => {
  const run = selection(t)
  assert.notEqual(run('pack', 'missing-pack', '--effort', 'deep').status, 0)
  assert.notEqual(run('pack', 'work', '--effort', 'omnipotent').status, 0)
})

test('Oracle selection keeps Executor focused while Rex goes light and Rivet goes deep without activation', (t) => {
  const r = selection(t)(
    'pack',
    'oracle',
    '--effort',
    'focused',
    '--discipline',
    'rex=light',
    '--discipline',
    'rivet=deep',
  )
  assert.equal(r.status, 0, r.stderr || r.stdout)
  const plan = JSON.parse(r.stdout)
  assert.equal(plan.id, 'oracle')
  assert.equal(plan.effort, 'focused')
  assert.equal(plan.activation, false)
  assert.deepEqual(plan.disciplines, { rex: 'light', rivet: 'deep', executor: 'focused' })
  assert.ok(typeof plan.owner === 'string' && plan.owner.trim())
  for (const values of [plan.evidence, plan.boundaries]) {
    assert.ok(Array.isArray(values) && values.length)
    assert.ok(values.every((v) => typeof v === 'string' && v.trim()))
  }
  for (const [name, effort] of Object.entries(plan.disciplines)) {
    const step = plan.steps.find((s: { name: string }) => s.name === name)
    assert.equal(step?.effort, effort, name)
    assert.ok(typeof step.action === 'string' && step.action.trim(), name)
  }
})
