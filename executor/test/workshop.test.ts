import { test } from 'node:test'
import assert from 'node:assert/strict'
import { index, directory } from '../src/catalog/directory.ts'
import { levels, packs } from '../src/packs.ts'
import { library, findSkills } from '../src/skills.ts'
import { routeId } from '../src/catalog/grammar.ts'
import mw from '../data/made-well.json' with { type: 'json' }
import transfer from './fixtures/workshop-transfer.json' with { type: 'json' }
import requests from './fixtures/workshop-requests.json' with { type: 'json' }
import forward from './fixtures/workshop-forward.json' with { type: 'json' }
test('Search and pack membership cover every shared entry in both directions', () => {
  const guides = new Set(directory.guides.map((g) => g.id))
  for (const row of library) {
    assert(row.when && row.near && row.instead && row.family && row.memberships.length, row.id)
    assert.equal(findSkills(row.probe)[0]?.id, row.id)
    for (const m of row.memberships)
      for (const effort of m.efforts) assert(index.inspect(m.id, effort)!.skills.includes(row.id), row.id)
  }
  for (const g of directory.guides) {
    assert(g.packs.length && g.access && g.route, g.id)
    for (const id of g.packs) assert(Object.hasOwn(packs, id), id)
  }
  for (const c of index.cards)
    for (const l of levels) {
      for (const r of index.inspect(c.id, l)!.resources)
        if (/^(skills|tools|commands|mcp)\//.test(r)) assert(guides.has(r), r)
    }
})
test('Known language regressions and routine controls', () => {
  for (const [q, targets] of [...requests, ...forward, ...transfer]) {
    assert(typeof q === 'string' && Array.isArray(targets))
    const hits = findSkills(q)
    if (targets.length) assert(targets.includes(hits[0]?.id), q)
    else assert.equal(hits.length, 0, q)
  }
})
test('Made Well source, addresses, spans, roles, protocols and old job names resolve', () => {
  const cards = index.cards
  const core = cards.filter((c) => c.layer === 'grammar')
  assert.equal(core.length, Object.keys(mw.routes).length)
  for (const [path, id] of Object.entries(mw.routes)) {
    const key = routeId(path),
      r = index.inspect(key, 'light')!
    assert.equal(r.address, path)
    assert.deepEqual(r.skills, [id])
    assert.equal(index.list(path).packs[0].id, key)
  }
  assert.equal(cards.filter((c) => c.layer === 'role').length, mw.roles.length)
  for (const role of mw.roles) {
    const card = index.inspect('mw-' + role.id, 'light')!
    assert.equal(card.input, role.slots.join(' '))
    assert.equal(card.role, role.id)
    assert(card.references.includes(role.path))
    assert.deepEqual(card.skills, role.method === 'none' ? [] : [role.method])
  }
  for (const job of mw.jobs) assert(index.list(job).packs[0]?.id.startsWith('mw-'), job)
  assert.equal(index.list('nq-answerer').packs[0].id, 'mw-answer')
  assert.deepEqual(
    cards.filter((c) => c.layer === 'process').map((c) => c.id),
    ['mw-ground', 'mw-rumen'],
  )
  for (const p of ['ideation', 'planning']) assert(packs['mw-ground'].note!.related!.includes('mw-' + p))
  for (const p of ['implementation', 'verification'])
    assert(packs['mw-rumen'].note!.related!.includes('mw-' + p))
  for (const c of cards.filter((c) => c.address)) {
    for (const ref of packs[c.id].note!.references)
      assert(Object.hasOwn(mw.evidence, ref) || [mw.overlay.name, mw.overlay.brief].includes(ref), ref)
  }
  const ids = mw.ontology.concepts.map((c) => c.id)
  for (const r of mw.ontology.relations) assert(ids.includes(r.from) && ids.includes(r.to))
})
test('Every individual prompt stands alone and never invokes an operation', () => {
  const texts = new Set<string>()
  for (const c of index.cards) {
    assert.equal(index.list(c.id).packs[0].id, c.id)
    for (const l of levels) {
      const p = index.inspect(c.id, l)!
      assert(p.input && p.boundaries.length && p.evidence.length && p.proposal)
      assert.equal(p.activation, false)
      assert.equal(p.effort, l)
      assert(!texts.has(p.prompt), p.id + ' ' + l)
      texts.add(p.prompt)
      for (const ref of p.related) assert(Object.hasOwn(packs, ref), p.id + ' ' + ref)
      if (c.layer === 'engine') assert.match(p.prompt, /Inspection only/)
      if (c.id === 'mw-landing' && l !== 'light') assert.match(p.status, /Proposed review only/)
      if (c.id === 'mw-implementation' && l !== 'light') assert.match(p.status, /Conditional/)
    }
  }
  assert.equal(texts.size, levels.length * index.cards.length)
})
test('Start and end resolve in the existing agent surface', () => {
  for (const q of ['start a session', 'resume my session', 'starting-m5-session'])
    assert.equal(index.list(q).packs[0].id, 'session-start')
  for (const q of ['end my session', 'close session', 'ending-m5-session'])
    assert.equal(index.list(q).packs[0].id, 'session-end')
})
