import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import {
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test, type TestContext } from 'node:test'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const cli = join(root, 'src/cli.ts')

function privateHome(t: TestContext) {
  assert.ok(
    process.allowedNodeEnvironmentFlags.has('--allow-net'),
    'Network denial requires a Node permission model that covers network access.',
  )
  const home = mkdtempSync(join(realpathSync(tmpdir()), 'cstl-releases-'))
  t.after(() => {
    rmSync(home, { recursive: true, force: true })
    assert.equal(existsSync(home), false)
  })
  return home
}

test('offline release checks keep dated baselines separate from current publication evidence', (t) => {
  const home = privateHome(t)
  const r = spawnSync(
    process.execPath,
    ['--permission', '--allow-fs-read=' + root, '--allow-fs-read=' + home, cli, 'releases', '--json'],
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
  const result = JSON.parse(r.stdout)
  assert.ok(Number.isFinite(Date.parse(result.observedAt)))
  assert.ok(Array.isArray(result.domains))
  assert.deepEqual(
    result.domains.map((x: { domain: string }) => x.domain),
    ['rex', 'rivet', 'executor'],
  )
  for (const card of result.domains) {
    assert.ok(typeof card.next === 'string' && card.next.trim())
    for (const kind of ['published', 'installed'] as const) {
      const entries = card[kind]
      assert.ok(Array.isArray(entries) && entries.length, card.domain + ' ' + kind)
      for (const entry of entries) {
        assert.ok(typeof entry.source === 'string' && entry.source.trim())
        assert.ok(['ok', 'unknown'].includes(entry.status))
        if (kind === 'published') assert.equal(entry.status, 'unknown', card.domain + ' ' + entry.source)
      }
    }
  }
  assert.deepEqual(readdirSync(home), [])
})

// The Mac app version probe uses an absolute plutil path. A private PATH alone cannot isolate it.
const guard = `
import child from 'node:child_process'
import { syncBuiltinESMExports } from 'node:module'
const exec = child.execFile
child.execFile = (file,...args) => {
  if (file !== 'rex') throw Error('Unavailable in the offline fixture')
  return exec(process.env.HOME+'/rex', ...args)
}
syncBuiltinESMExports()
`

for (const [scenario, args, version, exit] of [
  ['local version', ['rex'], '1.2.3-preview.4', 0],
  ['invalid version', ['rex'], 'invalid', 0],
  ['aggregate with M5 available', [], '1.2.3-preview.4', 0],
  ['aggregate with M5 unavailable', [], '', 1],
] as const) {
  test('release checks read only the explicit M5 Rex socket once for ' + scenario, (t) => {
    const home = privateHome(t)
    const log = join(home, 'requests')
    writeFileSync(log, '')
    writeFileSync(
      join(home, 'rex'),
      `#!${process.execPath}
require('node:fs').appendFileSync(process.env.LOG, JSON.stringify(process.argv.slice(2))+'\\n')
process.stdout.write(JSON.stringify({rex_version:process.env.VERSION}))
process.exitCode=Number(process.env.EXIT)
`,
      { mode: 0o700 },
    )
    const r = spawnSync(
      process.execPath,
      [
        '--permission',
        '--allow-child-process',
        '--allow-fs-read=' + root,
        '--allow-fs-read=' + home,
        '--allow-fs-write=' + log,
        '--import',
        'data:text/javascript,' + encodeURIComponent(guard),
        cli,
        'releases',
        ...args,
        '--json',
      ],
      {
        cwd: home,
        encoding: 'utf8',
        timeout: 15000,
        env: {
          HOME: home,
          CSTL_HOME: home,
          PATH: home,
          LOG: log,
          REX_SERVER: 'conflicting-target',
          VERSION: version,
          EXIT: String(exit),
        },
      },
    )
    assert.ifError(r.error)
    assert.notEqual(r.status, null)
    const requests = readFileSync(log, 'utf8')
      .trim()
      .split('\n')
      .filter(Boolean)
      .map((line) => JSON.parse(line))
    assert.deepEqual(
      requests,
      [
        [
          '-S',
          join(home, 'Library/Application Support/rex/server.sock'),
          '--autostart=false',
          'api',
          'call',
          'server.version',
        ],
      ],
      r.stderr,
    )
    const { domains } = JSON.parse(r.stdout)
    const readings = domains
      .find((d: { domain: string }) => d.domain === 'rex')
      .installed.filter((item: { source: string }) => item.source.includes('server.version'))
    assert.equal(readings.length, 1)
    if (version === '1.2.3-preview.4') {
      assert.equal(readings[0].status, 'ok')
      assert.equal(readings[0].version, version)
    } else {
      assert.equal(readings[0].status, 'unknown')
      assert.equal(readings[0].version, undefined)
    }
  })
}
