import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import type { TestContext } from 'node:test'
import { fileURLToPath } from 'node:url'

export const launcher = fileURLToPath(new URL('../bin/const', import.meta.url))

export function verifyExit(t: TestContext, pid: number) {
  assert.ok(pid > 0)
  assert.throws(() => process.kill(pid, 0), { code: 'ESRCH' })
  t.diagnostic('Verified fixture PID ' + pid + ' exited')
}

export function project(t: TestContext) {
  const base = mkdtempSync(join(realpathSync(tmpdir()), 'const-source-'))
  t.diagnostic('Isolated source fixture ' + base)
  t.after(() => {
    rmSync(base, { recursive: true, force: true })
    assert.equal(existsSync(base), false)
    t.diagnostic('Verified removal of ' + base)
  })
  const repo = join(base, 'project')
  const home = join(base, 'home')
  mkdirSync(home)
  mkdirSync(repo)
  const env = {
    HOME: home,
    TMPDIR: base,
    CSTL_HOME: home,
    PATH: dirname(process.execPath) + ':/opt/homebrew/bin:/usr/bin:/bin',
    GIT_CONFIG_GLOBAL: '/dev/null',
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_CEILING_DIRECTORIES: base,
  }
  function run(command: string, args: string[], input = '', cwd = repo) {
    const r = spawnSync(command, args, {
      cwd,
      env,
      input,
      encoding: 'utf8',
      timeout: 30000,
      maxBuffer: 2 * 1024 * 1024,
    })
    assert.ifError(r.error)
    verifyExit(t, r.pid)
    assert.notEqual(r.status, null, r.stderr.slice(0, 400))
    return r
  }
  const init = run('git', ['init', '--quiet', '--template='])
  assert.equal(init.status, 0, init.stderr)
  function write(path: string, body: string) {
    const file = join(repo, path)
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, body)
    return file
  }
  function code(program: string, cwd = repo) {
    const r = run(launcher, ['code', '--json'], program, cwd)
    assert.ok(!(r.stdout + r.stderr).includes('FORBIDDEN_FIXTURE_CONTENT'), 'private file content escaped')
    assert.ok(!r.stdout.includes(base), 'an absolute source path escaped')
    return r
  }
  function execute(program: string, cwd = repo) {
    const r = code(program, cwd)
    assert.equal(r.status, 0, (r.stderr || r.stdout).slice(0, 400))
    const envelope = JSON.parse(r.stdout)
    assert.equal(envelope.runtime, 'executor')
    assert.ok(Object.hasOwn(envelope, 'result'))
    return envelope.result
  }
  function refuse(program: string, cwd = repo) {
    const r = code(program, cwd)
    assert.ok(Buffer.byteLength(r.stdout + r.stderr) < 64 * 1024, 'oversized refusal')
    if (r.status !== 0) {
      assert.ok((r.stdout + r.stderr).trim(), 'missing refusal reason')
      return
    }
    const envelope = JSON.parse(r.stdout)
    assert.equal(envelope.runtime, 'executor')
    assert.equal(envelope.result?.ok, false, program.slice(0, 160))
    assert.ok(envelope.result.error)
  }
  return { repo, home, env, write, run, execute, refuse }
}
