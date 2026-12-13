import notes from '../data/skill-index.json' with { type: 'json' }
import audit from '../data/skill-audit.json' with { type: 'json' }
import live from '../data/executor-packs.json' with { type: 'json' }
import catalog from '../data/catalog.json' with { type: 'json' }
import { packs, levels } from './packs.ts'
import { requireThat } from './io.ts'
import { skillSearch } from './skill-search.ts'
import { skillGuidance } from './skill-guidance.ts'

const pinned = catalog.items.filter((x) => x.kind === 'skills')
requireThat(
  [notes, audit, live].every((d) => d.revision === catalog.revision),
  'Refresh the skill map for this catalog revision.',
)
const names = new Set(pinned.map((x) => x.id))
const byId = new Map(notes.items.map((i) => [i.id, i]))
const observed = new Map(audit.records.map((r) => [r.id, r]))
requireThat(
  names.size === notes.items.length && names.size === audit.records.length,
  'Skill coverage changed. Refresh discovery before use.',
)
export const library = pinned.map((item) => {
  const entry = byId.get(item.id)
  const facts = observed.get(item.id)
  requireThat(
    entry && facts && (entry.near === 'native' || names.has(entry.near)),
    'Missing skill or neighbor for ' + item.id,
  )
  const memberships = Object.entries(packs).flatMap(([id, p]) => {
    const efforts = levels.filter((l) =>
      Object.values(p.parts).some((part) => part[l].slice(1).includes('skills/' + item.id)),
    )
    return efforts.length ? [{ id, name: p.name, efforts }] : []
  })
  const published = live.packs.filter((p) => p.skills.some((s) => s.id === item.id)).map((p) => p.id)
  return { ...item, ...entry, facts, memberships, published, advice: skillGuidance(item.id) }
})
export const families = [...new Set(library.map((row) => row.family))].sort()
const search = skillSearch(library)
export function findSkills(query: string) {
  const group = families.find((f) => f.toLowerCase() === query.trim().toLowerCase())
  const hits = group
    ? library.filter((r) => r.family === group).map((r) => ({ id: r.id, hits: [group] }))
    : search(query)
  return hits.map((hit) => {
    const entry = library.find((i) => i.id === hit.id)!
    return {
      id: entry.id,
      kind: entry.kind,
      description: entry.description,
      entry: entry.entry,
      sha256: entry.sha256,
      title: entry.title,
      when: entry.when,
      matched: hit.hits,
      near: entry.near,
      instead: entry.instead,
      family: entry.family,
      advice: entry.advice,
      packs: entry.memberships.map((m) => m.id),
      published: entry.published,
    }
  })
}
