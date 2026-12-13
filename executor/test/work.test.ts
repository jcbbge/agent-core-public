import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test, type TestContext } from 'node:test'
import { fileURLToPath } from 'node:url'

const cli = fileURLToPath(new URL('../src/cli.ts', import.meta.url))
const ref = { namespace: 'studio', key: 'example-s0-check.3', occurrence: 'd9jye0a11j6hgxdtdqsh60ew20dl00' }
const flags = ['--namespace', ref.namespace, '--occurrence', ref.occurrence]
const verified = {
  ...ref,
  title: 'Private client work',
  observedAt: new Date().toISOString(),
  source: 'WorkUnit.GetView',
  done: true,
  landed: true,
  live: null,
  landing: 'landed',
  commit: 'b'.repeat(40),
  deployment: 'no-receipt',
  cleanup: { state: 'recorded' },
  next: { owner: 'project', text: 'Inspect the deployment receipt.' },
  evidence: {
    release: 'The operator said LIVE YES',
    checks: [{ name: 'private check', passed: true }],
    checkedAt: Date.now(),
    landingReason: null,
    resources: [],
    verifiedCandidate: null,
    landedTree: 'd'.repeat(40),
  },
}

function fixture(t: TestContext) {
  const dir = mkdtempSync(join(tmpdir(), 'cstl-work-'))
  t.after(() => {
    rmSync(dir, { recursive: true, force: true })
    assert.equal(existsSync(dir), false)
  })
  const state = join(dir, 'state')
  const pointer = join(state, 'work.json')
  const calls = join(dir, 'calls')
  writeFileSync(calls, '')
  writeFileSync(
    join(dir, 'rivet-unit'),
    `#!${process.execPath}
const fs = require('node:fs')
fs.appendFileSync(process.env.CALLS, JSON.stringify(process.argv.slice(2)) + '\\n')
process.stdout.write(process.env.REPLY)
process.exitCode = Number(process.env.CODE)
`,
    { mode: 0o700 },
  )
  function run(args: string[], card: unknown = verified, exit = 0) {
    const r = spawnSync(process.execPath, [cli, ...args], {
      cwd: dir,
      encoding: 'utf8',
      timeout: 15000,
      env: {
        HOME: dir,
        PATH: dir,
        CSTL_HOME: state,
        CALLS: calls,
        CODE: String(exit),
        REPLY: typeof card === 'string' ? card : JSON.stringify(card),
      },
    })
    assert.ifError(r.error)
    assert.notEqual(r.status, null, r.stderr)
    return r
  }
  const invocations = () =>
    readFileSync(calls, 'utf8')
      .trim()
      .split('\n')
      .filter(Boolean)
      .map((line) => JSON.parse(line) as string[])
  return { run, pointer, invocations }
}

function expectRead(argv: string[], pinned: boolean) {
  assert.deepEqual(argv.slice(0, 2), ['status', ref.key])
  assert.deepEqual(argv.slice(2).sort(), ['--evidence', '--json', ...(pinned ? flags : [])].sort())
  if (pinned) {
    assert.equal(argv[argv.indexOf('--namespace') + 1], ref.namespace)
    assert.equal(argv[argv.indexOf('--occurrence') + 1], ref.occurrence)
  }
}

function expectUnknown(r: ReturnType<ReturnType<typeof fixture>['run']>) {
  assert.notEqual(r.status, 0, r.stdout)
  assert.match(r.stdout + r.stderr, /\bunknown\b|could not check/i)
}

test('work reports authoritative fields and typed nulls, leaving no remembered work', (t) => {
  const { run, pointer, invocations } = fixture(t)
  const r = run(['work', ref.key, ...flags, '--json'])
  assert.equal(r.status, 0, r.stderr)
  const card = JSON.parse(r.stdout)
  for (const k of [
    'namespace',
    'key',
    'occurrence',
    'source',
    'observedAt',
    'done',
    'landed',
    'live',
    'deployment',
    'next',
    'evidence',
  ] as const) {
    assert.deepEqual(card[k], verified[k], k)
  }
  assert.equal(existsSync(pointer), false)
  assert.equal(invocations().length, 1)
  expectRead(invocations()[0]!, true)
})

test('human status separates missing proof, explicit inapplicability and a negative observation', (t) => {
  const { run } = fixture(t)
  for (const [changes, expected] of [
    [{}, /LIVE\W+UNKNOWN/i],
    [{ landed: null, live: null, landing: null, commit: null, deployment: 'not-applicable' }, /LIVE\W+N\/A/i],
    [{ landed: false, live: false, landing: 'queued', commit: null, deployment: 'not-landed' }, /LIVE\W+NO\b/i],
  ] as const) {
    const r = run(['work', ref.key], { ...verified, ...changes })
    assert.equal(r.status, 0, r.stderr)
    assert.match(r.stdout, /DONE\W+YES\b/i)
    assert.match(r.stdout, expected)
  }
})

test('remember saves only a private identity, resume re-reads it in a separate process', (t) => {
  const { run, pointer, invocations } = fixture(t)
  const saved = run(['remember', ref.key, '--json'])
  assert.equal(saved.status, 0, saved.stderr)
  assert.deepEqual(JSON.parse(readFileSync(pointer, 'utf8')), ref)
  assert.equal(statSync(pointer).mode & 0o077, 0)
  const nowLive = run(['resume', '--json'], { ...verified, deployment: 'recorded', live: true })
  assert.equal(nowLive.status, 0, nowLive.stderr)
  assert.equal(JSON.parse(nowLive.stdout).live, true)
  assert.equal(invocations().length, 2)
  expectRead(invocations()[0]!, false)
  expectRead(invocations()[1]!, true)
})

test('a reused key cannot retarget a resume, even if the reader returns a successful replacement', (t) => {
  const { run, pointer, invocations } = fixture(t)
  assert.equal(run(['remember', ref.key]).status, 0)
  const replacement = { ...verified, occurrence: 'hssx3xom9r03bwv66k8nr6eudrcl00' }
  expectUnknown(run(['resume', '--json'], replacement))
  assert.equal(invocations().length, 2)
  expectRead(invocations()[1]!, true)
  assert.deepEqual(JSON.parse(readFileSync(pointer, 'utf8')), ref)
  assert.equal(run(['remember', ref.key], replacement).status, 0)
  assert.deepEqual(JSON.parse(readFileSync(pointer, 'utf8')), { ...ref, occurrence: replacement.occurrence })
})

test('bad evidence cannot replace an existing pointer, including an exit-zero unknown card', (t) => {
  const { run, pointer } = fixture(t)
  assert.equal(run(['remember', ref.key]).status, 0)
  const initial = readFileSync(pointer, 'utf8')
  const key = 'replacement'
  const candidate = { ...verified, key }
  for (const [card, code] of [
    [
      {
        ...candidate,
        source: null,
        observedAt: null,
        done: null,
        landed: null,
        live: null,
        deployment: 'unknown',
      },
      0,
    ],
    [{ ...candidate, source: 'terminal' }, 0],
    [{ ...candidate, namespace: 'foreign' }, 0],
    [verified, 0],
    [{ ...candidate, live: 'true' }, 0],
    [{ ...candidate, observedAt: undefined }, 0],
    ['broken JSON', 0],
    [candidate, 1],
  ] as const) {
    expectUnknown(run(['remember', key, ...flags, '--json'], card, code))
    assert.equal(readFileSync(pointer, 'utf8'), initial)
  }
})

test('absent or malformed pointers and invalid work keys cannot reach the reader', (t) => {
  const { run, pointer, invocations } = fixture(t)
  expectUnknown(run(['resume']))
  assert.equal(run(['remember', ref.key]).status, 0)
  writeFileSync(pointer, JSON.stringify({ key: ref.key, namespace: ref.namespace }))
  expectUnknown(run(['resume']))
  expectUnknown(run(['remember', 'invalid key; exit']))
  assert.equal(invocations().length, 1)
  assert.deepEqual(JSON.parse(readFileSync(pointer, 'utf8')), { key: ref.key, namespace: ref.namespace })
})
