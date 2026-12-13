import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test, type TestContext } from 'node:test'
import { fileURLToPath } from 'node:url'

const cli = fileURLToPath(new URL('../src/cli.ts', import.meta.url))
const root = fileURLToPath(new URL('../', import.meta.url))
const stamp = new Date().toISOString()
const status = {
  pid: 17001,
  instance_id: 'fixture-id',
  host_id: 'fixture-host',
  started_at: stamp,
  exit_empty: false,
  session_count: 2,
  api_revision: 24,
  config: { generation: 1, hash: 'a'.repeat(64) },
}
const registry = {
  units: [{ key: 'example', namespace: 'default', occurrence: 'd9jye0a11j6hgxdtdqsh60ew20dl00' }],
}
const action = {
  id: 'report:example',
  state: 'action',
  owner: 'rivet',
  reason: 'missing delivery receipt',
  next: 'Inspect the recorded delivery.',
}
type Observation = { status: 'ok' | 'unknown' | 'attention'; source: string; detail: string }
type Reply = { data: unknown; exit?: number }

function probe(t: TestContext, domain: 'rex' | 'rivet', replies: Record<string, Reply>) {
  // Node passes permissions to the fake tools. Use the canonical macOS /private/var path for the log.
  const dir = mkdtempSync(join(realpathSync(tmpdir()), 'cstl-probe-'))
  t.after(() => {
    rmSync(dir, { recursive: true, force: true })
    assert.equal(existsSync(dir), false)
  })
  const log = join(dir, 'requests')
  writeFileSync(log, '')
  for (const tool of ['rex', 'rivet-unit']) {
    writeFileSync(
      join(dir, tool),
      `#!${process.execPath}
const fs=require('node:fs')
const argv=process.argv.slice(2)
fs.appendFileSync(process.env.LOG,JSON.stringify(['${tool}',...argv])+'\\n')
const route='${tool}'==='rex' ? 'local' : argv[0]
const r=JSON.parse(process.env.REPLIES)[route]
if(!r)process.exit(2)
process.stdout.write(typeof r.data==='string'?r.data:JSON.stringify(r.data))
process.exitCode=r.exit??0
`,
      { mode: 0o700 },
    )
  }
  const r = spawnSync(
    process.execPath,
    [
      '--permission',
      '--allow-child-process',
      '--allow-fs-read=' + root,
      '--allow-fs-read=' + dir,
      '--allow-fs-write=' + log,
      cli,
      'oracle',
      domain,
      '--json',
    ],
    {
      cwd: dir,
      encoding: 'utf8',
      timeout: 15000,
      env: {
        HOME: dir,
        CSTL_HOME: dir,
        PATH: dir,
        LOG: log,
        REX_SERVER: 'conflicting-target',
        REPLIES: JSON.stringify(replies),
      },
    },
  )
  assert.ifError(r.error)
  assert.notEqual(r.status, null)
  assert.ok(r.stdout.trim(), r.stderr)
  const card = JSON.parse(r.stdout)
  assert.equal(card.domain, domain)
  assert.ok(Number.isFinite(Date.parse(card.observedAt)))
  assert.ok(card.owner && card.next)
  const observations: Observation[] = card.observations
  assert.ok(observations.length)
  for (const o of observations) {
    assert.ok(o.source && o.detail)
    assert.ok(['ok', 'unknown', 'attention'].includes(o.status))
  }
  const requests = readFileSync(log, 'utf8')
    .trim()
    .split('\n')
    .filter(Boolean)
    .map((s) => JSON.parse(s) as string[])
  assert.ok(requests.length)
  if (domain === 'rex') {
    assert.deepEqual(requests, [
      [
        'rex',
        '-S',
        join(dir, 'Library/Application Support/rex/server.sock'),
        '--autostart=false',
        'api',
        'call',
        'server.status',
      ],
    ])
  } else {
    for (const [name, ...argv] of requests) {
      assert.equal(name, 'rivet-unit')
      if (argv[0] === 'status') assert.deepEqual(argv.slice(1).sort(), ['--json', '--list'])
      else {
        assert.equal(argv[0], 'exceptions')
        assert.deepEqual(argv.slice(1).sort(), ['--json', '--latest'])
      }
    }
  }
  return observations.map((o) => o.status)
}

test('Rex checks the explicit M5 socket once despite an inherited target', (t) => {
  assert.deepEqual(probe(t, 'rex', { local: { data: status } }), ['ok'])
})

for (const [reason, local] of [
  ['missing evidence', { data: {} }],
  ['invalid JSON', { data: 'not JSON' }],
  ['unavailable server', { data: '', exit: 1 }],
] as const) {
  test('Rex reports unknown without fallback for ' + reason, (t) => {
    assert.deepEqual(probe(t, 'rex', { local }), ['unknown'])
  })
}

test('valid Rivet exception data survives the expected exit-one signal', (t) => {
  const states = probe(t, 'rivet', {
    status: { data: registry },
    exceptions: { data: { status: 'EXCEPTIONS', asOf: stamp, exceptions: [action] }, exit: 1 },
  })
  assert.ok(states.includes('ok'))
  assert.ok(states.includes('attention'))
})

test('Rivet registry failures and malformed checker replies remain unknown on exit zero', (t) => {
  const states = probe(t, 'rivet', {
    status: { data: { error: 'Could not reach the WorkUnit registry.' } },
    exceptions: { data: {} },
  })
  assert.ok(states.includes('unknown'))
  assert.ok(!states.includes('ok'))
})

for (const [label, minutes, expected] of [
  ['21 minutes old', -21, 'ok'],
  ['23 minutes old', -23, 'unknown'],
  ['30 seconds ahead', 0.5, 'ok'],
  ['90 seconds ahead', 1.5, 'unknown'],
] as const) {
  test('Rivet exception freshness when the report is ' + label, (t) => {
    const asOf = new Date(Date.now() + minutes * 60_000).toISOString()
    const states = probe(t, 'rivet', {
      status: { data: registry },
      exceptions: { data: { status: 'CLEAR', asOf, exceptions: [] } },
    })
    assert.deepEqual(states.sort(), ['ok', expected].sort())
  })
}

for (const [label, report] of [
  ['a clear report with an action', { status: 'CLEAR', asOf: stamp, exceptions: [action] }],
  ['an exception report with no exceptions', { status: 'EXCEPTIONS', asOf: stamp, exceptions: [] }],
  ['an unreadable date', { status: 'CLEAR', asOf: 'invalid', exceptions: [] }],
  [
    'a malformed exception',
    { status: 'EXCEPTIONS', asOf: stamp, exceptions: [{ ...action, state: 'resolved' }] },
  ],
] as const) {
  test('Rivet keeps the registry visible alongside ' + label, (t) => {
    const states = probe(t, 'rivet', {
      status: { data: registry },
      exceptions: { data: report, exit: report.status === 'EXCEPTIONS' ? 1 : 0 },
    })
    assert.deepEqual(states.sort(), ['ok', 'unknown'])
  })
}
