import type { Pack, Level } from '../packs.ts'
import type { Route } from './operations.ts'
import { skillSearch, type Searchable } from '../skill-search.ts'

type Skill = Searchable & { family: string; near: string; instead: string }
export type Directory = {
  packs: Record<string, Pack>
  operations: Route[]
  guides: Route[]
  skills: Skill[]
  source: string
}

export function resolve(id: string, pack: Pack, effort: Level, overrides = new Map<string, Level>()) {
  const steps = Object.entries(pack.parts).map(([name, part]) => {
    const effective = overrides.get(name) ?? effort
    const [action, ...resources] = part[effective]
    return {
      name,
      effort: effective,
      override: overrides.has(name),
      action,
      resources: [...new Set(resources)],
    }
  })
  const disciplines = Object.fromEntries(steps.map((s) => [s.name, s.effort]))
  const resources = [...new Set(steps.flatMap((s) => s.resources))]
  const { owner, name, boundaries, evidence, note } = pack
  const input = note?.input ?? pack.when
  const status = note?.sourceStatus?.[steps[0].effort] ?? 'Proposed prompt. No runtime change.'
  const prompt = [
    name + ' · ' + effort,
    'Use the supplied material for this purpose. ' + input,
    ...steps.map((s) => (steps.length > 1 || s.override ? s.name + ' · ' + s.effort + ' · ' : '') + s.action),
    ...boundaries,
    ...evidence.map((s) => 'Expected return — ' + s),
    ...(resources.length ? ['Use only relevant, available references — ' + resources.join(', ') + '.'] : []),
    ...(note?.sourceStatus ? [status] : []),
    'Stay within the existing assignment. Record sources and material limits. This preview grants no authority.',
  ].join('\n')
  return {
    id,
    name,
    owner,
    effort,
    disciplines,
    steps,
    resources,
    boundaries,
    evidence,
    input,
    prompt,
    status,
    layer: note?.layer ?? 'practice',
    address: note?.address,
    role: note?.role,
    references: note?.references ?? [],
    related: note?.related ?? [],
    proposal: true,
    activation: false,
  }
}
const normal = (s: string) =>
  s
    .trim()
    .slice(0, 1024)
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
const tokens = (s: string) =>
  normal(s)
    .split(' ')
    .filter(
      (v) =>
        v.length > 1 &&
        !/^(how|to|for|an|the|this|find|in|my|on|of|and|is|me|show|please|can|do|where|use|with|at|are|by)$/.test(
          v,
        ),
    )
const group = (a: string) => a.split('/')[1] || 'work'
const distinct = <T>(entries: T[]) => [...new Set(entries)]
const session =
  /^(?:please |let s |can we )?(?:start|end|open|pause|wrap up|close|stop|resume|begin|finish) (?:a |an |the |my |this |our |today s |m5 |new |work |current )*session(?: now| on m5| please| for today)?$/
export const allocation = (p: Pack) =>
  distinct(Object.values(p.parts).flatMap((part) => Object.values(part).flatMap((v) => v.slice(1))))
function classify(q: string) {
  if (session.test(q)) return /\b(end|pause|wrap|close|stop|finish)\b/.test(q) ? 'session-end' : 'session-start'
}
export function indexDirectory(d: Directory) {
  const cards = Object.entries(d.packs).map(([id, p]) => {
    const area = p.note?.address
    const names = [id, p.name, ...(p.note?.aliases ?? [])]
    if (p.note?.layer === 'grammar' && area) names.push(area, area.split('/').at(-1) ?? 'work')
    const keys = distinct(names.map(normal).filter(Boolean))
    const refs = allocation(p)
    return {
      id,
      keys,
      refs,
      summary: {
        id,
        name: p.name,
        when: p.when,
        layer: p.note?.layer ?? 'practice',
        address: area,
        role: p.note?.role,
        disciplines: Object.keys(p.parts),
        skills: refs.filter((x) => x.startsWith('skills/')).map((x) => x.slice(7)),
      },
      words: new Set(tokens(names.join(' ') + ' ' + (area ? group(area) : '') + ' ' + p.when)),
    }
  })
  const scoreSkills = skillSearch(d.skills)
  const guide = new Map(d.guides.map((r) => [r.id, r]))
  const rankOps = d.operations.map((o) => ({
    o,
    keys: [o.id, o.title, o.id.split('.').at(-1)!, o.guide ?? ''].filter(Boolean).map(normal),
    words: new Set(tokens(o.find)),
  }))
  const active = new Set(d.skills.map((s) => 'skills/' + s.id))
  const byId = new Map(d.skills.map((s) => [s.id, s]))
  const forward = new Map<string, string[]>()
  for (const r of d.operations) for (const id of r.packs) forward.set(id, [...(forward.get(id) ?? []), r.id])
  function list(query: string) {
    const raw = query.trim().toLowerCase().slice(0, 1024)
    const q = normal(raw.replace(/^(?:pack|packs|tools)\//, '').replace(/^tools\./, ''))
    const term = q
      .replace(/^(?:made well|madewell|mw) /, '')
      .replace(/^(role|practice|protocol|session|process|engine|return|companion)s$/, '$1')
    const words = distinct(tokens(term))
    const sessionId = classify(q)
    const explicit = raw.startsWith('pack/') || raw.startsWith('packs/') || /^(mw|made well|madewell)\b/.test(q)
    const route = raw === '/' ? '/' : raw.replace(/^(?:made well|madewell|mw)(?=\/)/, '')
    const role = raw.match(/^(?:mw-)?(bs|td|tk|ld)-/)
    const requested = Object.hasOwn(d.packs, route) ? route : undefined
    const family = d.skills.find((i) => i.family.toLowerCase() === raw)?.family
    const qualified = /^(?:skills|tools|commands|mcp)\//.test(raw)
    const hits =
      !raw || (qualified && !raw.startsWith('skills/')) || family || sessionId ? [] : scoreSkills(raw)
    const target = family
      ? d.skills.filter((s) => s.family === family).map((s) => s.id)
      : hits.slice(0, 3).map((s) => s.id)
    const key = hits[0]?.id
    const category = ['skills', 'commands', 'tools', 'mcp', 'operations', 'actions', 'packs'].includes(raw)
    const mw = /^(?:made well|madewell|mw)$/.test(q)
    const operations = rankOps
      .map(({ o, keys, words: v }) => {
        const normalized = normal(o.id)
        const exact =
          raw === o.guide || q === normalized || keys.includes(q) || 'tools ' + q === normal(o.guide ?? '')
        const score = exact
          ? 100
          : category && ['actions', 'operations'].includes(q)
            ? 50
            : words.length && words.length <= 7 && words.every((s) => v.has(s))
              ? 10 + words.length
              : 0
        return { o, score }
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
    const opIds = operations.filter((r) => r.score === operations[0]?.score).flatMap((r) => r.o.packs)
    const targeted = mw || explicit || route.startsWith('/') || role || requested || sessionId
    const browse = !raw || raw === 'packs' || raw === '*'
    const proposals = cards
      .map(({ keys, summary, refs, words: v, id }) => {
        const a = summary.address
        const directAddress = summary.layer === 'grammar' && (a === route || a === raw)
        const score = browse
          ? 5
          : id === requested || id === sessionId || directAddress
            ? 200
            : mw && a
              ? summary.layer === 'grammar'
                ? 80
                : 10
              : (role || raw.startsWith('mw-')) && keys.includes(q)
                ? 150
                : !qualified && q && (keys.includes(q) || (a && keys.includes(term)))
                  ? 125
                  : /^(?:grammar|process|protocol|role|engine|return|practice|companion|session)$/.test(term) &&
                      summary.layer === term
                    ? 75
                    : a && group(a) === term
                      ? 60
                      : opIds.includes(id) && !explicit
                        ? 55
                        : refs.includes(raw) && qualified
                          ? 45
                          : words.length && words.every((s) => v.has(s))
                            ? 35
                            : key &&
                                !targeted &&
                                refs.includes('skills/' + key) &&
                                !['engine', 'role', 'protocol', 'process'].includes(summary.layer)
                              ? 20 +
                                (refs[0] === 'skills/' + key ? 5 : 0) +
                                (summary.layer === 'grammar' ? 3 : 0)
                              : 0
        return { summary, score }
      })
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score)
    const exact = proposals[0]?.score >= 125 || mw
    return {
      packs: proposals.map((x) => x.summary),
      exact,
      operations: operations.map((r) => r.o),
      directOperation: operations[0]?.score === 100,
      hits,
      targets: target,
    }
  }
  function inspect(id: string, effort: Level, overrides = new Map<string, Level>()) {
    if (!Object.hasOwn(d.packs, id)) return
    const preview = resolve(id, d.packs[id], effort, overrides)
    const reference = preview.resources.filter((x) => active.has(x)).map((x) => x.slice(7))
    return {
      ...preview,
      skills: reference,
      operations: forward.get(id) ?? [],
      ...(preview.address ? { madeWellRevision: d.source } : {}),
    }
  }
  function marker(ref: string) {
    const g = guide.get(ref)
    if (!g) return
    const skill = ref.startsWith('skills/') ? byId.get(ref.slice(7)) : undefined
    return {
      surface: g.surface,
      route: g.route,
      access: g.access,
      packs: g.packs,
      ...(g.example ? { example: g.example } : {}),
      ...(skill ? { family: skill.family, when: skill.when, near: skill.near, instead: skill.instead } : {}),
    }
  }
  return { list, inspect, marker, cards: cards.map((c) => c.summary) }
}
