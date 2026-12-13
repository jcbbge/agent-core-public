import { test } from 'node:test'
import assert from 'node:assert/strict'
import { index } from '../src/catalog/directory.ts'
import catalog from '../data/catalog.json' with { type: 'json' }
import { servePrimitives } from '../../primitives/mcp/skill-gateway/catalog.mjs'

const items = new Map(
  catalog.items.map((i) => [i.kind + '/' + i.id, { ...i, summary: i.description, files: new Map() }]),
)
const lookup = (q, args = {}, status = 200) => {
  const url = new URL('http://localhost/primitives')
  url.search = new URLSearchParams({ q, ...args }).toString()
  return servePrimitives(
    items,
    'pin',
    url,
    (code, r) => {
      assert.equal(code, status, q)
      return r
    },
    index,
  )
}
test('Member queries select an exact inert preview at every level', () => {
  for (const card of index.cards) {
    for (const level of ['light', 'focused', 'deep']) {
      const x = lookup(card.id + ' ' + level)
      assert.equal(x.preview?.id, card.id)
      assert.equal(x.preview.effort, level)
      assert.equal(x.preview.prompt, index.inspect(card.id, level).prompt)
      assert.equal(x.preview.activation, false)
    }
  }
  for (const entry of catalog.items) assert.equal(lookup(entry.id, { kind: entry.kind }).items[0]?.id, entry.id)
  assert.equal(lookup('source.graph').operations[0].id, 'source.graph')
  assert.equal(lookup('start a session').preview?.id, 'session-start')
  assert.equal(lookup('close session').preview?.id, 'session-end')
})
test('Browse by existing query parameters without losing entries across pages or revisions', () => {
  for (const q of ['packs', 'made well', 'operations']) {
    let offset = 0,
      ids = []
    do {
      const r = lookup(q, { revision: 'pin', offset })
      ids.push(...(r.packs ?? r.operations).map((i) => i.id))
      offset = r.nextOffset
      if (offset === null) assert.equal(r.total, ids.length)
    } while (offset !== null)
    assert.equal(new Set(ids).size, ids.length)
    assert.equal(
      ids.length,
      q === 'packs' ? index.cards.length : q === 'made well' ? index.cards.filter((c) => c.address).length : 50,
    )
  }
  lookup('packs', { offset: 12 }, 409)
  lookup('mw-confirm deep', { revision: 'stale' }, 409)
  lookup('x'.repeat(257), {}, 400)
})
