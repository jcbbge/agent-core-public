import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import {
  constants,
  accessSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readlinkSync,
  realpathSync,
  rmSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test, type TestContext } from 'node:test'
import { fileURLToPath } from 'node:url'

const installer = fileURLToPath(new URL('../bin/install.ts', import.meta.url))
const destinations = ['.local/bin/const', '.local/bin/executor-mcp-auth']
const retired = [
  '.local/bin/cstl',
  '.agents/skills',
  '.claude/skills',
  '.config/opencode/skills',
  '.pi/agent/skills',
  '.codex/skills',
]
function fixture(t: TestContext) {
  const home = mkdtempSync(join(tmpdir(), 'cstl home-'))
  t.after(() => {
    rmSync(home, { recursive: true, force: true })
    assert.equal(existsSync(home), false)
  })
  const links = destinations.map((d) => join(home, d))
  const instructions = [
    '.codex/AGENTS.md',
    '.claude/CLAUDE.md',
    '.config/opencode/AGENTS.md',
    '.pi/agent/AGENTS.md',
  ].map((name) => join(home, name))
  for (const path of instructions) {
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, 'existing user instruction\n')
  }
  const run = (...args: string[]) => {
    const r = spawnSync(process.execPath, [installer, ...args], {
      cwd: home,
      encoding: 'utf8',
      timeout: 15000,
      env: { HOME: home, PATH: dirname(process.execPath), TMPDIR: home },
    })
    assert.ifError(r.error)
    assert.notEqual(r.status, null, r.stderr)
    for (const path of instructions) assert.equal(readFileSync(path, 'utf8'), 'existing user instruction\n')
    return r
  }
  return { home, links, run }
}

function absent(paths: string[]) {
  for (const p of paths) assert.equal(lstatSync(p, { throwIfNoEntry: false }), undefined, p)
}

test('one client and helper, no per-harness distribution, repeatable install and removal', (t) => {
  const { home, run, links } = fixture(t)
  for (const changed of [links, []]) {
    const r = run('--json')
    assert.equal(r.status, 0, r.stderr)
    assert.deepEqual(JSON.parse(r.stdout).changed, changed)
    for (const target of links) {
      accessSync(target, constants.X_OK)
      assert.equal(realpathSync(target), join(dirname(installer), target.split('/').at(-1)!))
    }
    absent(retired.map((p) => join(home, p)))
  }
  for (const changed of [links, []]) {
    const r = run('--remove', '--json')
    assert.equal(r.status, 0, r.stderr)
    assert.deepEqual(JSON.parse(r.stdout).changed, changed)
    absent(links)
  }
})
test('an independently installed skill cannot be touched by the client installer', (t) => {
  const { home, run } = fixture(t)
  const target = join(home, '.agents/skills/other/SKILL.md')
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, 'preserve this')
  for (const flags of [[], ['--remove']]) {
    assert.equal(run(...flags).status, 0)
    assert.equal(readFileSync(target, 'utf8'), 'preserve this')
  }
})
test('the installed client preserves discipline overrides on a minimal startup PATH', (t) => {
  const { home, links, run } = fixture(t)
  const installed = run('--json')
  assert.equal(installed.status, 0, installed.stderr)
  const cwd = join(home, 'another project')
  mkdirSync(cwd)
  for (const command of links.slice(0, 1)) {
    const result = spawnSync(
      command,
      ['pack', 'invoice', '--effort', 'focused', '--discipline', 'backend=deep', '--json'],
      { cwd, encoding: 'utf8', timeout: 15000, env: { HOME: home, PATH: '/usr/bin:/bin' } },
    )
    assert.ifError(result.error)
    assert.equal(result.status, 0, result.stderr)
    const pack = JSON.parse(result.stdout)
    assert.equal(pack.id, 'invoice')
    assert.equal(pack.effort, 'focused')
    assert.equal(pack.disciplines.backend, 'deep')
  }
})

for (const index of [0, 1]) {
  for (const kind of ['file', 'foreign link'] as const) {
    test(`a conflicting ${kind} at ${destinations.at(index)} stops the whole installation during preflight`, (t) => {
      const { home, links, run } = fixture(t)
      const conflict = links.at(index)!
      const foreign = join(home, 'another-package')
      mkdirSync(dirname(conflict), { recursive: true })
      if (kind === 'file') writeFileSync(conflict, 'keep me')
      else symlinkSync(foreign, conflict)
      const r = run('--json')
      assert.notEqual(r.status, 0)
      absent(links.filter((link) => link !== conflict))
      assert.equal(run('--remove').status, 0)
      if (kind === 'file') assert.equal(readFileSync(conflict, 'utf8'), 'keep me')
      else assert.equal(readlinkSync(conflict), foreign)
    })
  }
}

test('removing a client leaves a replacement helper alone', (t) => {
  const { run, links } = fixture(t)
  assert.equal(run().status, 0)
  unlinkSync(links[1]!)
  writeFileSync(links[1]!, 'replacement helper')
  assert.equal(run('--remove').status, 0)
  assert.equal(readFileSync(links[1]!, 'utf8'), 'replacement helper')
  absent([links[0]!])
})
