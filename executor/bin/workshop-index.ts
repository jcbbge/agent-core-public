/** Render the human index from the same registry as both selectors. No method or prompt bodies are copied. */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { strict as assert } from 'node:assert'
import { atomic, root } from '../src/io.ts'
import { index, directory } from '../src/catalog/directory.ts'
import { library, families } from '../src/skills.ts'
import { packs } from '../src/packs.ts'
import { routeId } from '../src/catalog/grammar.ts'
import mw from '../data/made-well.json' with { type: 'json' }
import catalog from '../data/catalog.json' with { type: 'json' }
const file = join(root, 'docs/WORKSHOP.md')
const rows: string[] = []
const add = (...lines: string[]) => rows.push(...lines.flatMap((s) => [s, '']))
const code = (s: string) => String.fromCharCode(96) + s + String.fromCharCode(96)
const joinIds = (s: string[]) => s.map(code).join(' ')
function table(head: string[], data: string[][]) {
  const row = (cells: string[]) =>
    '| ' + cells.map((s) => s.replaceAll('|', '\\|').replaceAll('\n', ' ')).join(' | ') + ' |'
  add(row(head), row(head.map(() => '---')), ...data.map(row))
}
const link = (ref: string) => {
  const item = catalog.items.find((i) => i.kind + '/' + i.id === ref)
  assert(item, ref)
  return '[' + item.id + '](../../primitives/' + ref + '/' + item.entry + ')'
}
const all = index.cards
const well = all.filter((c) => c.address)
const phases = ['/brainstorm', '/discovery', '/delivery', '/landing']
add(
  '# The workshop',
  '[Made Well](#made-well) · [Job packs](#job-packs) · [Skills](#skills) · [Tool routes](#tool-routes) · [Connected operations](#connected-operations) · [Sources](#sources)',
)
add(
  'Ask for the result in your current conversation. A direct answer stays direct. For specialist work, the agent can select one prepared prompt and bring in only what changes the decision.',
  '**' +
    library.length +
    ' shared skills** across ' +
    families.length +
    ' families · **' +
    all.length +
    ' prompt packs** including ' +
    well.length +
    ' for Made Well · **' +
    directory.operations.length +
    ' operation routes**. Provider features and project-only material stay outside the shared catalog.',
  'Light starts with the smallest complete contribution. Focused adds a relevant comparison or check. Deep investigates the difficult case and its recovery. Required evidence and permissions stay fixed. A preview cannot create, promote, test or release work.',
)
add(
  '## Made Well',
  '**Brainstorm → Discovery → Delivery → Landing**',
  'Brainstorm can end with one grounded possibility. Discovery shapes selected intent into candidate work. Delivery handles the accepted outcome. Landing accounts for what arrived, what was learned, where it went and the cost of correction. These are selectable defaults. The same work shape applies across domains.',
)
const aliases = (id: string) => packs[id].note?.aliases?.find((s) => s.endsWith('()'))
const keys = [
  '/',
  ...phases.flatMap((p) => [p, ...Object.keys(mw.routes).filter((k) => k.startsWith(p + '/'))]),
]
assert.equal(keys.length, Object.keys(mw.routes).length)
table(
  ['Work address', 'Prompt pack', 'Pinned method', 'Decision'],
  keys.map((p) => {
    const id = routeId(p)
    return [
      code(p) + (aliases(id) ? ' ' + code(aliases(id)!) : ''),
      code(id),
      link(directory.packs[id].parts.judgment.light[1]),
      packs[id].when,
    ]
  }),
)
add(
  '**Ground** travels with Ideation and Planning. **Rumen** travels with Implementation and Verification. Neither adds a gate. Makers do not run tests. Independent check design remains blind. The engine verifies the result. The Arbiter attributes failure.',
  'Implementation depth depends on the fixed brief. Landing has a sourced base return. Its Focused and Deep options are proposed reviews. The four faces are Delta, Learned, Propagated and Tax.',
  'The role cards are review prompts. The runtime owns composition, assignments and output contracts. Each role answers its own prior exchange. The answer procedure replaces the historical separate answerer.',
)
function show(title: string, layer: string) {
  const set = all.filter((c) => c.layer === layer)
  add('### ' + title + ' · ' + set.length)
  table(
    ['Prompt pack', 'Job', 'Use when'],
    set.map((c) => [code(c.id), c.name, c.when]),
  )
}
show('Spanning processes', 'process')
show('Shared procedures and rules', 'protocol')
add('### Agent roles · ' + mw.roles.length)
table(
  ['Review pack', 'Role', 'Assignment', 'Provisioned method'],
  mw.roles.map((r) => [
    code('mw-' + r.id),
    '[' + r.id + '](../../../madewell/' + r.path + ')',
    r.title,
    r.method === 'none' ? 'Role only' : link('skills/' + r.method),
  ]),
)
add(
  '### Engine steps',
  'These inspection prompts trace the runtime design. They grant no right to operate the engine. The table makes no claim that a particular actor has been deployed.',
)
for (const address of [...new Set(well.filter((c) => c.layer === 'engine').map((c) => c.address!))]) {
  const steps = well.filter((c) => c.layer === 'engine' && c.address === address)
  add('**' + (address === '/' ? 'Shared engine functions' : address) + '**')
  table(
    ['Inspection pack', 'Evidence to inspect'],
    steps.map((s) => [code(s.id), s.when]),
  )
}
show('Landing returns', 'return')
show('Optional Brainstorm methods', 'companion')
add(
  '## Job packs',
  'Start and end mean the same thing in an M5 terminal or Rex. Use the work reference to recover the right occurrence. Keep local terminal identity separate from work state.',
)
show('Session continuity', 'session')
show('Work by discipline', 'practice')
add(
  '## Skills',
  'Each row links to the canonical skill. The last column names the closest alternative when the first method would be a poor fit. The [decision index](../data/skill-index.json) records the exact distinction, search terms and acceptance examples.',
)
const short = (s: string) => s.toLowerCase().replaceAll(' ', '-')
add(families.map((f) => '[' + f + '](#' + short(f) + ')').join(' · '))
for (const f of families) {
  add('### ' + f)
  table(
    ['Method', 'Reach for it when', 'Pack membership', 'Alternative'],
    library
      .filter((r) => r.family === f)
      .map((r) => [
        link('skills/' + r.id),
        r.when,
        joinIds(r.memberships.map((m) => m.id)),
        r.near === 'native' ? 'Direct answer' : link('skills/' + r.near),
      ]),
  )
}
add(
  '## Tool routes',
  'Workspace methods run in the authorized local Git directory through Executor. The connected server knows how to find their instructions. Project paths and code stay on the host.',
)
const local = directory.operations.filter((o) => o.surface === 'workspace')
table(
  ['Question', 'Workspace action', 'Guide'],
  local.map((o) => [o.title, code(o.id), link(o.guide!)]),
)
for (const [kind, name] of [
  ['tools', 'Host tools and templates'],
  ['commands', 'Command references'],
  ['mcp', 'MCP guides'],
]) {
  add('### ' + name)
  table(
    ['Guide', 'Boundary', 'Jobs'],
    directory.guides
      .filter((g) => g.family === kind && g.surface !== 'workspace')
      .map((g) => [link(g.id), g.access, joinIds(g.packs)]),
  )
}
add(
  '## Connected operations',
  'This is an inventory of discoverable methods. Check the live schema, scope and authority before any use. Listing an operation does not demonstrate its effects.',
)
const member = directory.operations.filter((o) => o.surface === 'member')
for (const job of new Set(member.flatMap((o) => o.packs))) {
  add('### ' + packs[job].name)
  table(
    ['Operation', 'Access'],
    member.filter((o) => o.packs.includes(job)).map((o) => [code(o.id), o.access]),
  )
}
add(
  '## Sources',
  'The [entry catalog](../data/catalog.json) pins Agent Core at ' +
    code(catalog.revision) +
    '. The [reference index](../data/references.json) identifies supporting files. The [audit](../data/skill-audit.json) records coverage and outstanding quality signals.',
  'The [Made Well map](../data/made-well.json) pins ' +
    code(mw.revision) +
    ' and records source hashes, the two design references, ' +
    mw.ontology.concepts.length +
    ' concepts and ' +
    mw.ontology.relations.length +
    ' relationships. See [the foundation](../../../madewell/FOUNDATION.md) and [the role protocol](../../../madewell/agents/protocol.md).',
  'The [pack registry](../src/packs.ts) supplies local and connected previews. See [agent use](AGENT-USE.md) for retrieval and [session guidance](SESSION.md) for continuity. The four curated quick picks remain available through the same connection and are separate from the prompt count.',
)
const body = rows.join('\n')
assert.equal(new Set(all.map((c) => c.id)).size, all.length)
for (const c of all) assert(body.includes(code(c.id)), c.id)
for (const g of directory.guides) assert(body.includes(link(g.id)), g.id)
if (process.argv[2] === '--write') await atomic(file, body)
else {
  assert.equal(process.argv[2], '--check')
  assert.equal(readFileSync(file, 'utf8'), body)
}
console.log(
  'Workshop index',
  library.length,
  'skills',
  all.length,
  'prompts',
  well.length,
  'Made Well',
  directory.operations.length,
  'operations',
)
