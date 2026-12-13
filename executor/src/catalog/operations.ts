import connected from '../../data/executor-operations.json' with { type: 'json' }
import catalog from '../../data/catalog.json' with { type: 'json' }
import { draft } from './card.ts'
import type { Pack } from '../packs.ts'

export type Route = {
  id: string
  title: string
  family: string
  surface: 'workspace' | 'member' | 'host' | 'reference' | 'method'
  access: string
  find: string
  route: string
  guide?: string
  packs: string[]
  example?: string
}

const sdk: [string, string, string, string, object][] = [
  [
    'files',
    'Locate a file',
    'filename path location find files directory partial name literal fd',
    'tools/fd',
    { query: 'ledger' },
  ],
  [
    'text',
    'Find literal text',
    'exact string substring occurrence literal text code grep ripgrep rg search lines',
    'tools/rg',
    { query: 'reconcile' },
  ],
  [
    'pattern',
    'Match syntax',
    'structural pattern syntax tree ast grep function call argument shape search',
    'tools/ast-grep',
    { file: 'src/ledger.ts', pattern: 'reconcile($A)' },
  ],
  [
    'outline',
    'List declarations',
    'file outline structural map declarations skeleton signatures summary composto',
    'tools/composto',
    { file: 'src/ledger.ts' },
  ],
  [
    'graph',
    'Trace a symbol',
    'call graph callers callees call sites definition dependency impact references coraline',
    'tools/coraline',
    { files: ['src/ledger.ts'], query: 'reconcile', relation: 'callers' },
  ],
  [
    'meaning',
    'Locate code by meaning',
    'search concept semantic by meaning offline colgrep',
    'tools/colgrep',
    { files: ['src/ledger.ts'], query: 'reconcile a balance' },
  ],
  [
    'php',
    'Trace PHP members',
    'php class member method typed references phpactor',
    'tools/phpactor',
    { files: ['src/Ledger.php'], className: 'Ledger', member: 'reconcile' },
  ],
  [
    'bigfile',
    'Read a bounded excerpt',
    'large file big file line number context symbol slice peek stats excerpt bigfile',
    'skills/navigating-big-files',
    { file: 'src/ledger.ts', op: 'context', line: 20 },
  ],
]
export const workspace: Route[] = sdk.map(([name, title, find, guide, input]) => ({
  id: 'source.' + name,
  title,
  family: 'Source and diagnosis',
  surface: 'workspace',
  access: 'Read only in the authorized M5 Git directory.',
  find,
  guide,
  packs: ['code-search'],
  route: 'Use const code --json on M5. Supply the program on stdin. Keep paths and source on the host.',
  example: 'return await tools.source.' + name + '(' + JSON.stringify(input) + ')',
}))
const reviews: [string, string, string, string, string, string, string][] = [
  [
    'rivet-readiness',
    'Inspect Rivet actor readiness',
    'A work record or permitted engine route needs investigation.',
    'Identify the exact namespace, work, occurrence and scope. Prefer existing unit evidence.',
    'Distinguish a read from a creation or an arbitrary action. Check actual availability before relying on it.',
    'Compare the actor evidence with the authorized owner and recorded child state.',
    'Current occurrence, permitted observations, limitations and next owner.',
  ],
  [
    'connection-review',
    'Inspect an Executor connection',
    'An installed integration appears absent or stale.',
    'Find the integration identity and owner without retrieving credentials.',
    'Separate catalog presence, saved connection and tools currently produced.',
    'Identify which stage failed and the minimum separately authorized recovery.',
    'Integration, owner scope, observed state and unanswered dependency.',
  ],
  [
    'access-review',
    'Review an access boundary',
    'A capability depends on account grants, OAuth, provider access or a policy.',
    'Identify the exact operation, principal and required grant from non-secret metadata.',
    'Distinguish a missing grant from policy or client configuration.',
    'Compare effective access with the narrowest permitted change and reversal.',
    'An access finding with redacted evidence and no credential material.',
  ],
  [
    'interface-review',
    'Inspect an integration contract',
    'An OpenAPI, GraphQL or MCP capability needs a compatibility review.',
    'Identify the installed interface and the specific operation needed.',
    'Compare expected and actual input and return shapes. Keep runtime reachability separate.',
    'Identify consumers, failure behavior and the reversible compatibility boundary.',
    'Contract differences, affected consumers and a proof target for one operation.',
  ],
]
export const reviewPacks: Record<string, Pack> = {}
for (const [id, name, when, light, focused, deep, output] of reviews)
  reviewPacks[id] = draft({
    layer: 'practice',
    owner: 'Authorized member',
    name,
    when,
    input: 'The operation, allowed account scope and available redacted evidence.',
    references: ['mcp/skill-gateway'],
    light: [light, 'mcp/skill-gateway'],
    focused: [focused],
    deep: [deep],
    output,
    stop: 'Review only. No account changes, model calls, grants, tool invocation or remote mutation follows from this preview.',
  })
function job(path: string) {
  if (path.startsWith('agent-core-skills.')) return 'distribution-review'
  if (path.startsWith('vps.')) return 'host-evidence'
  if (path.startsWith('rivet-engine.')) return 'rivet-readiness'
  if (path.match(/^executor\.(graphql|mcp|openapi)\./)) return 'interface-review'
  if (path.match(/\.(connections|integrations)\./)) return 'connection-review'
  return 'access-review'
}
const readonlyNames = new Set(
  'discoverPacks loadSkills discoverPrimitives readPrimitive get list listNames capacity getIntegration getServer'.split(
    ' ',
  ),
)
const protectedNames = new Set('inspect items probe probeEndpoint detect previewSpec'.split(' '))
export const member: Route[] = connected.map(({ path: id, description }) => {
  const short = id.split('.').at(-1)!
  const name = id.replaceAll('.', ' ').replace(/([a-z])([A-Z])/g, '$1 $2')
  const access = readonlyNames.has(short)
    ? 'Scoped read. Confirm member and target first.'
    : protectedNames.has(short)
      ? 'Sensitive operation. Check account, data and network authority first.'
      : 'Potential effect. Separate explicit authority and a live schema are required.'
  return {
    id,
    title: name,
    family: 'Executor · ' + id.split('.')[0],
    surface: 'member',
    access,
    packs: [job(id)],
    find: name + ' ' + (short === 'capacity' ? 'host capacity' : description),
    route:
      'Inspect tools.describe.tool({path:"' +
      id +
      '"}) on the existing Executor connection. Confirm its current availability and policy before use.',
  }
})
export const operations = [...workspace, ...member]
const byGuide = new Map(workspace.map((r) => [r.guide, r]))
export function guideRoutes(packs: Record<string, Pack>): Route[] {
  const membership = new Map<string, Set<string>>()
  for (const [id, p] of Object.entries(packs))
    for (const part of Object.values(p.parts))
      for (const recipe of Object.values(part))
        for (const resource of recipe.slice(1)) {
          if (!membership.has(resource)) membership.set(resource, new Set())
          membership.get(resource)!.add(id)
        }
  return catalog.items.map(({ id, kind, description }) => {
    const ref = kind + '/' + id
    const local = byGuide.get(ref)
    const groups = [...(membership.get(ref) ?? [])]
    const common = { id: ref, guide: ref, packs: groups, title: id, find: id + ' ' + description, family: kind }
    if (local)
      return {
        ...common,
        surface: 'workspace',
        access: local.access,
        route: local.id + ' · ' + local.route,
        example: local.example,
      }
    const inspect = 'Read const guide ' + ref + ' on M5 or the pinned readPrimitive entry through Executor.'
    if (kind === 'skills') return { ...common, surface: 'method', access: 'Instructions only.', route: inspect }
    if (kind === 'commands')
      return {
        ...common,
        surface: 'reference',
        access: 'Command guide. No host shortcut is installed by this entry.',
        route: inspect + ' For its method select skills/' + id + '.',
      }
    if (kind === 'mcp')
      return {
        ...common,
        surface: 'reference',
        access: 'A guide cannot prove a connection.',
        route: inspect + ' Verify the operation on the existing member surface.',
      }
    if (id === 'agent-messaging')
      return {
        ...common,
        surface: 'reference',
        access: 'Handoff template only.',
        route: inspect + ' Use the authorized parent channel.',
      }
    return {
      ...common,
      surface: 'host',
      access: 'Host prerequisite only. No callable Executor action observed.',
      route:
        inspect + ' Resolve host support and authorization separately. Never invent a member tool address.',
    }
  })
}
