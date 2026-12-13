import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { index, directory } from '../src/catalog/directory.ts'
import { workspace } from '../src/catalog/operations.ts'
import { project } from './source-fixture.ts'

test('Every advertised workspace example is executable as printed and leaves its fixture intact', (t) => {
  const { write, execute, repo } = project(t)
  write(
    'src/ledger.ts',
    [
      '// Reconcile a balance',
      'export function reconcile(balance:number){ return Math.round(balance) }',
      'export function post(){ return reconcile(42) }',
      ...Array.from({ length: 19 }, (_, i) => '// line ' + (i + 4)),
    ].join('\n'),
  )
  write(
    'src/Ledger.php',
    '<?php\nclass Ledger { public function reconcile(): int {return 42;} public function post(): int {return $this->reconcile();} }\n',
  )
  const files = () => readdirSync(dirname(repo), { recursive: true }).sort()
  const before = files()
  const names = execute(
    'return (await tools.search({namespace:"source",query:"",limit:20})).items.map(i=>i.path)',
  )
  assert.deepEqual(names.sort(), workspace.map((r) => r.id).sort())
  for (const action of workspace) {
    const route = index.list(action.id).operations[0]
    assert.equal(route.id, action.id)
    assert(route.example)
    const result = execute(route.example)
    assert.equal(result.ok, true, action.id + ' ' + JSON.stringify(result.error))
    assert(result.data)
    assert.deepEqual(files(), before, action.id)
    t.diagnostic('verified ' + action.id)
  }
})
test('The operations map contains unique names with a job and a bounded route', () => {
  const ids = new Set()
  for (const o of directory.operations) {
    assert(!ids.has(o.id), o.id)
    ids.add(o.id)
    assert(o.access && o.route && o.packs.length, o.id)
    assert.equal(index.list(o.id).operations[0]?.id, o.id)
    for (const id of o.packs) assert(index.inspect(id, 'light')?.operations.includes(o.id), id)
  }
})
