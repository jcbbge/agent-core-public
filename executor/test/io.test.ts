import assert from 'node:assert/strict'
import type { ChildProcess } from 'node:child_process'
import { channel } from 'node:diagnostics_channel'
import { test, type TestContext } from 'node:test'
import { runRead } from '../src/io.ts'

const report =
  JSON.stringify({
    status: 'EXCEPTIONS',
    asOf: new Date().toISOString(),
    exceptions: [
      { id: 'fixture', state: 'action', owner: 'rivet', reason: 'missing proof', next: 'Check evidence.' },
    ],
  }) + '\n'

function readFixture(t: TestContext, finish: string, timeout = 3000) {
  const children = channel('child_process')
  let child: ChildProcess | undefined
  function capture(message: unknown) {
    child = (message as { process: ChildProcess }).process
  }
  children.subscribe(capture)
  t.after(() => {
    children.unsubscribe(capture)
    assert.ok(child?.pid)
    const pid = child.pid
    assert.throws(() => process.kill(pid, 0), { code: 'ESRCH' })
    t.diagnostic('Verified fixture PID ' + pid + ' exited with ' + (child.signalCode ?? child.exitCode))
  })
  // Flush complete JSON before the failure, so success cannot depend on parsing only.
  const script = 'process.stdout.write(' + JSON.stringify(report) + ', () => { ' + finish + ' })'
  return runRead(process.execPath, ['--permission', '-e', script], timeout, [0, 1])
}

test('a terminated reader cannot certify even a complete response', async (t) => {
  await assert.rejects(readFixture(t, 'process.kill(process.pid, "SIGTERM")'))
})

test('a response printed before a timeout cannot become evidence', async (t) => {
  await assert.rejects(readFixture(t, 'setTimeout(() => {}, 3000)', 350))
})

test('a completed exit-one exception read preserves the exact response', async (t) => {
  assert.equal(await readFixture(t, 'process.exitCode = 1'), report)
})
