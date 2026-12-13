import assert from 'node:assert/strict'
import { symlinkSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { project } from './source-fixture.ts'

const call = (input: object) => 'return await tools.source.bigfile(' + JSON.stringify(input) + ')'

test('Big File is discoverable and described by Executor without exposing host globals', (t) => {
  const { execute } = project(t)
  const reply = execute(`
    const search = await tools.search({query:'bigfile'})
    const details = await tools.describe.tool({path:'source.bigfile'})
    return {paths:search.items.map(item=>item.path),details,globals:[typeof process,typeof require,typeof Buffer]}
  `)
  assert.ok(reply.paths.includes('source.bigfile'))
  assert.match(JSON.stringify(reply.details), /\bfile\b/i)
  assert.match(JSON.stringify(reply.details), /\bop\b/i)
  assert.deepEqual(reply.globals, ['undefined', 'undefined', 'undefined'])
})

test('Big File resolves a three-line method in 30,000 lines with all seven operations', (t) => {
  const { write, execute } = project(t)
  const method = ['  reconcile() {', '    return "precise-needle"', '  }']
  const lines = Array<string>(30000).fill('// unrelated padding')
  lines.splice(27499, 5, 'class Example {', ...method, '}')
  const source = lines.join('\n')
  write('ledger.ts', source)
  const result = execute(`
    const read = input=>tools.source.bigfile({file:'ledger.ts',...input})
    return {
      load:await read({op:'load'}),
      stats:await read({op:'stats'}),
      symbols:await read({op:'symbols',query:'reconcile'}),
      grep:await read({op:'grep',query:'precise-needle'}),
      context:await read({op:'context',line:27502}),
      peek:await read({op:'peek',symbol:'Example.reconcile'}),
      slice:await read({op:'slice',start:27501,end:27503})
    }
  `)
  assert.ok(Buffer.byteLength(JSON.stringify(result)) < 64 * 1024)
  for (const op of ['load', 'stats', 'symbols', 'grep', 'context', 'peek', 'slice'])
    assert.equal(result[op]?.ok, true, op + ' ' + JSON.stringify(result[op]?.error))
  for (const { data } of [result.load, result.stats]) {
    assert.equal(data.lines, 30000)
    assert.equal(data.bytes, Buffer.byteLength(source))
    assert.ok(JSON.stringify(data).includes('ledger.ts'))
  }
  const [item] = result.symbols.data.items
  assert.deepEqual([item.name, item.line, item.endLine], ['Example.reconcile', 27501, 27503])
  const [hit] = result.grep.data.hits
  assert.deepEqual([hit.line, hit.symbol], [27502, 'Example.reconcile'])
  assert.equal(result.context.data.symbol, 'Example.reconcile')
  for (const { data } of [result.peek, result.slice]) {
    assert.equal(data.text.trim(), method.join('\n').trim())
    assert.equal(data.start ?? data.startLine ?? data.line, 27501)
    assert.equal(data.end ?? data.endLine, 27503)
  }
})

test('Big File refuses ambiguous names and wrong qualifiers instead of choosing the first match', (t) => {
  const { write, execute, refuse } = project(t)
  write('methods.ts', 'class One { post() {return 1} }\nclass Two { post() {return 2} }')
  const peek = (symbol: string) => call({ file: 'methods.ts', op: 'peek', symbol })
  const valid = execute(peek('Two.post'))
  assert.equal(valid.ok, true)
  assert.match(valid.data.text, /return 2/)
  for (const name of ['post', 'Missing.post']) refuse(peek(name))
})

test('Source boundary keeps reads inside the selected Git subtree and excludes private paths', (t) => {
  const { repo, home, write, refuse } = project(t)
  const secret = '// FORBIDDEN_FIXTURE_CONTENT'
  const outside = write('other.ts', secret)
  write('.gitignore', 'ignored.ts\n')
  for (const file of ['ignored.ts', '.hidden.ts', 'node_modules/pkg/index.ts', 'nested/local.ts'])
    write(file, secret)
  symlinkSync(outside, join(repo, 'linked.ts'))
  const read = (file: string) => call({ op: 'slice', file, start: 1, end: 1 })
  for (const file of ['ignored.ts', '.hidden.ts', 'node_modules/pkg/index.ts', 'linked.ts']) refuse(read(file))
  refuse(read('../other.ts'), join(repo, 'nested'))
  refuse(read(outside), join(repo, 'nested'))
  write('../home/standalone.ts', secret)
  refuse(read('standalone.ts'), home)
})

test('Source boundary limits a single oversized line and aggregate program output', (t) => {
  const { write, refuse } = project(t)
  write('long.ts', '//' + 'x'.repeat(512 * 1024))
  refuse(call({ op: 'slice', file: 'long.ts', start: 1, end: 1 }))
  refuse('return Array(128).fill("x".repeat(4096))')
})
