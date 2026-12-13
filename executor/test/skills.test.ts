import assert from 'node:assert/strict'
import { test } from 'node:test'
import { library, findSkills, families } from '../src/skills.ts'
import { select } from '../src/select.ts'
import { workshop } from '../src/workshop.ts'
import { levels } from '../src/packs.ts'
import catalog from '../data/catalog.json' with { type: 'json' }
import development from './fixtures/workshop-requests.json' with { type: 'json' }
import forward from './fixtures/workshop-forward.json' with { type: 'json' }

test('one path to each shared entry, with a decision boundary and a positive check', () => {
  const ids = new Set(catalog.items.filter((i) => i.kind === 'skills').map((i) => i.id))
  assert.deepEqual(new Set(library.map((i) => i.id)), ids)
  assert.equal(library.length, ids.size)
  assert.equal(new Set(library.map((i) => i.probe)).size, ids.size)
  for (const i of library) {
    for (const field of [i.when, i.title, i.terms, i.instead, i.probe, i.pass, i.refinement])
      assert.ok(field.trim(), i.id)
    assert.ok(i.near !== i.id && (i.near === 'native' || ids.has(i.near)))
    const card = findSkills('skills/' + i.id)
    assert.equal(card[0]?.sha256, i.sha256)
    assert.equal(card.length, 1)
    const found = select('find', [i.id]).data as { items: { id: string; kind: string }[] }
    assert.equal(found.items.filter((x) => x.kind === 'skills' && x.id === i.id).length, 1)
  }
  const browsed = families.flatMap((f) => findSkills(f).map((i) => i.id))
  assert.equal(browsed.length, ids.size)
  assert.deepEqual(new Set(browsed), ids)
})
test('the closest method can be read directly, and a pack does not dispatch work', () => {
  const direct = select('find', ['what becomes possible']).text
  assert.match(direct, /mapping-adjacent-possibilities/)
  assert.match(direct, /adjacent/)
  const big = select('find', ['big file']).text
  assert.match(big, /tools\.source\.bigfile/)
  assert.match(big, /literal/)
  assert.match(select('pack', ['code-search']).text, /op: "context"/)
  for (const id of Object.keys(workshop))
    for (const effort of levels) {
      const answer = select('pack', [id, '--effort', effort]).data as {
        resources: string[]
        activation: boolean
      }
      assert.equal(answer.activation, false)
      if (effort === 'light') assert.equal(answer.resources.length, 1)
      for (const resource of answer.resources)
        assert.ok(
          library
            .find((x) => 'skills/' + x.id === resource)
            ?.memberships.some((p) => p.id === id && p.efforts.includes(effort)),
        )
    }
})
test('measure lookup against development and held-out language separately, with native controls', (t) => {
  for (const [name, cases] of [
    ['development', development],
    ['forward', forward],
  ] as const) {
    let n = 0,
      first = 0,
      top3 = 0,
      controls = 0,
      native = 0,
      literal = 0
    for (const row of cases) {
      const [query, targets] = row
      assert.ok(typeof query === 'string' && Array.isArray(targets))
      const ids = findSkills(query)
        .slice(0, 3)
        .map((i) => i.id)
      if (!targets.length) {
        controls++
        if (!ids.length) native++
        continue
      }
      n++
      assert.ok(targets.every((id) => library.some((i) => i.id === id)))
      const words = query.toLowerCase().split(/\s+/)
      if (
        library.some(
          (i) =>
            targets.includes(i.id) &&
            words.every((w) => ('skills/' + i.id + ' ' + i.description).toLowerCase().includes(w)),
        )
      )
        literal++
      if (targets.includes(ids[0])) first++
      if (ids.some((id) => targets.includes(id))) top3++
    }
    t.diagnostic(JSON.stringify({ name, n, first, top3, controls, native, literal }))
  }
})
