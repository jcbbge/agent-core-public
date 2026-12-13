import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

type Phase = { id: string; steps: { id: string; status: string; evidence: string[] }[] }
test('the local program map preserves order, unique steps and evidence without carrying Studio completion forward', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'cstl-plan-'))
  t.after(() => {
    rmSync(dir, { recursive: true, force: true })
    assert.equal(existsSync(dir), false)
  })
  const cli = fileURLToPath(new URL('../src/cli.ts', import.meta.url))
  const r = spawnSync(process.execPath, [cli, 'plan', '--json'], {
    cwd: dir,
    encoding: 'utf8',
    timeout: 15000,
    env: { HOME: dir, CSTL_HOME: dir, PATH: dir },
  })
  assert.ifError(r.error)
  assert.equal(r.status, 0, r.stderr)
  const phases: Phase[] = JSON.parse(r.stdout).phases
  assert.deepEqual(
    phases.map((p) => p.id),
    ['foundation', 'studio', 'infinity', 'product', 'release'],
  )
  const ids = new Set<string>()
  for (const phase of phases) {
    assert.ok(phase.steps.length, phase.id)
    for (const step of phase.steps) {
      assert.ok(step.id.trim() && !ids.has(step.id), step.id)
      ids.add(step.id)
      assert.ok(step.status.trim())
      assert.ok(Array.isArray(step.evidence))
      if (step.status.toLowerCase() === 'verified') {
        assert.ok(
          step.evidence.length && step.evidence.every((e) => typeof e === 'string' && e.trim()),
          step.id,
        )
        assert.ok(['foundation', 'studio'].includes(phase.id), phase.id)
      }
    }
  }
})
