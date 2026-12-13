import { index } from './catalog/directory.ts'
import { findSkills, families } from './skills.ts'
import { packs, levels, type Level } from './packs.ts'
import { requireThat, exactArgs, type Answer } from './io.ts'
import catalog from '../data/catalog.json' with { type: 'json' }
const { items, revision } = catalog

export const primitives = [
  ['directives', 'Standing instructions', 'Prove applicability at session entry.'],
  ['rules', 'Conditional requirements', 'A matching case activates the expected rule.'],
  ['skills', 'On-demand methods', 'A pinned procedure and its required material can be read.'],
  ['commands', 'Named shortcuts', 'The host resolves the intended operation.'],
  ['tools', 'Executable actions', 'Verify availability and behavior under the actual identity.'],
  [
    'hooks',
    'Lifecycle controls',
    'Demonstrate a refusal before the prohibited action. Observing after the fact is insufficient.',
  ],
  ['mcp', 'Connected servers', 'Read the required capability through the authorized connection.'],
  ['subagents', 'Bounded delegation', 'Trace the exact order, result and responsibility to the parent.'],
  ['plugins', 'Installed bundles', 'Prove every required part works together.'],
].map(([id, name, proof]) => ({ id, name, proof, indexed: items.filter((x) => x.kind === id).length }))

export const recipes = index.cards
function level(x: string | undefined): Level {
  const v = levels.find((l) => l === x)
  requireThat(v, 'Effort must be light, focused or deep.')
  return v
}
function resolvePack(args: string[]): Answer {
  const [id, ...flags] = args
  requireThat(Object.hasOwn(packs, id), 'Choose a pack from const packs.')
  const pack = packs[id]
  let chosen: Level | undefined
  const overrides = new Map<string, Level>()
  for (let i = 0; i < flags.length; i += 2) {
    const flag = flags[i],
      value = flags[i + 1]
    if (flag === '--effort' && !chosen) {
      chosen = level(value)
      continue
    }
    requireThat(flag === '--discipline' && value, 'Use --effort once and --discipline NAME=LEVEL per override.')
    const pair = value.split('='),
      key = pair[0]
    requireThat(
      pair.length === 2 && Object.hasOwn(pack.parts, key) && !overrides.has(key),
      'Unknown, malformed or repeated discipline.',
    )
    overrides.set(key, level(pair[1]))
  }
  const effort = chosen ?? 'light'
  const preview = index.inspect(id, effort, overrides)!
  const data = { ...preview, revision }
  const lines = [preview.prompt]
  if (preview.resources.some((r) => r.startsWith('skills/')))
    lines.push('Read one applicable method with const guide skills/ID.')
  if (preview.operations.length) lines.push('Mapped operations · ' + preview.operations.join(', '))
  lines.push('Preview only. No action was invoked.')
  return { data, text: lines.join('\n') }
}
export function select(cmd: string, args: string[]): Answer {
  if (cmd === 'pack') return resolvePack(args)
  if (cmd === 'find') return find(args.join(' ').trim())
  if (cmd === 'packs') {
    const view = index.list(args.join(' ')).packs
    const groups = [...new Set(view.map((p) => p.layer))].map(
      (k) => k + ' · ' + view.filter((p) => p.layer === k).length,
    )
    const rows = args.length ? view.slice(0, 12).map((p) => p.id + ' · ' + p.when) : groups
    return {
      data: { packs: view, activation: false },
      text: [
        view.length + ' prompt packs · preview only',
        ...rows,
        ...(args.length && view.length > 12 ? ['Use --json for all matches.'] : []),
        'Use const find with the decision or const pack ID for one prompt.',
      ].join('\n'),
    }
  }
  exactArgs(args, 0, 'const ' + cmd)
  if (cmd === 'primitives')
    return {
      data: { primitives },
      text: primitives.map((p) => p.id + ' · ' + p.name + ' · ' + p.proof).join('\n'),
    }
  return {
    data: { packs: recipes },
    text: recipes.map((p) => p.id + ' · ' + p.when + ' [' + p.disciplines.join(', ') + ']').join('\n'),
  }
}

function find(query: string): Answer {
  const normalized = query.toLowerCase()
  const result = index.list(query)
  const proposals = result.packs.slice(0, 3)
  const actions = result.operations.slice(0, /^(actions|operations)$/.test(normalized) ? 50 : 3)
  const words = normalized.split(/\s+/)
  const literal = items.filter((i) =>
    words.every((word) => (i.kind + '/' + i.id + ' ' + i.description).toLowerCase().includes(word)),
  )
  const directory = normalized === 'skills'
  const family = families.find((name) => name.toLowerCase() === normalized)
  const qualified = /^(?:commands|tools|mcp|skills)\//.test(normalized)
  const matches =
    query && !directory && (!qualified || normalized.startsWith('skills/')) ? findSkills(query) : []
  const exact = literal.filter((i) => i.id === normalized || i.kind + '/' + i.id === normalized)
  const direct = new Map(matches.map((i) => [i.id, i]))
  const seen = new Set<string>()
  const found = [...exact, ...matches, ...(family ? [] : literal)]
    .filter((i) => {
      const id = i.kind + '/' + i.id
      if (seen.has(id)) return false
      seen.add(id)
      return true
    })
    .map((i) => (i.kind === 'skills' ? (direct.get(i.id) ?? i) : i))
  const summary = found.length + ' entries · Agent Core ' + revision.slice(0, 10)
  const data = {
    revision,
    items: found.map((item) => ({ ...item, route: index.marker(item.kind + '/' + item.id) })),
    packs: proposals,
    operations: actions,
    activation: false,
    ...(directory || !found.length ? { families } : {}),
  }
  const helpers = () => [
    ...actions.map(
      (a) => a.id + ' · ' + a.title + '\n' + a.route + (a.example ? '\n' + a.example : '') + '\n' + a.access,
    ),
  ]
  if (
    result.exact &&
    proposals.length &&
    (!exact.length || normalized.startsWith('mw-') || normalized.startsWith('pack/'))
  ) {
    const best = proposals[0]
    return {
      data,
      text: [
        'const pack ' + best.id + ' · ' + best.when,
        ...(best.address ? ['Made Well · ' + best.address + ' · ' + best.layer] : []),
        'Preview only.',
      ].join('\n'),
    }
  }
  if ((result.directOperation && actions.length) || ['actions', 'operations'].includes(normalized))
    return {
      data,
      text: actions.length > 3 ? actions.map((a) => a.id + ' · ' + a.access).join('\n') : helpers().join('\n'),
    }
  if (directory)
    return {
      data,
      text: [summary, 'Choose a family with const find "FAMILY" or search by the decision.', ...families].join(
        '\n',
      ),
    }
  const count = family ? found.length : matches.length && !exact.some((i) => i.kind !== 'skills') ? 3 : 12
  const lines = found.slice(0, count).map((i) => {
    const row = i.kind === 'skills' ? direct.get(i.id) : undefined
    if (!row) return i.kind + '/' + i.id + ' · ' + i.description.slice(0, 110)
    const route = row.packs.length ? ' · ' + row.packs.slice(0, 2).join(' / ') : ''
    return 'skills/' + i.id + ' · ' + (family ? row.title : row.when) + route
  })
  const best = matches.length && found[0]?.kind === 'skills' ? matches[0] : undefined
  if (best && !family) {
    lines.push(
      'Choose ' +
        (best.near === 'native' ? 'native work' : 'skills/' + best.near) +
        ' instead if ' +
        best.instead.charAt(0).toLowerCase() +
        best.instead.slice(1),
    )
    if (best.advice) lines.push(best.advice)
    if (!best.advice)
      lines.push(
        'Read one method with const guide skills/' + best.id + '. Skip it if the task is already clear.',
      )
  }
  if (exact[0] && exact[0].kind !== 'skills') {
    const card = index.marker(exact[0].kind + '/' + exact[0].id)
    if (card) lines.push(card.route, card.access)
  }
  if (proposals.length && !family)
    lines.push('Prompt · const pack ' + proposals[0].id + ' · ' + proposals[0].name)
  if (actions.length && !family) lines.push(...helpers().slice(0, 1))
  if (!found.length && !actions.length && !proposals.length)
    lines.push('No clear match. Stay native or browse const find skills for a specialist decision.')
  else if (found.length > count && !matches.length)
    lines.push('Refine your query or use --json for all matches.')
  return { data, text: [summary, ...lines].join('\n') }
}
