import * as S from 'effect/Schema'
import { m5Rex } from './rex.ts'
import { exactArgs, runRead, single, StudioError, requireThat, type Answer } from './io.ts'
import catalog from '../data/catalog.json' with { type: 'json' }

type Observation = {
  status: 'ok' | 'attention' | 'unknown'
  source: string
  detail: string
  evidence?: unknown
}
const text = S.String.check(S.makeFilter((s) => s.trim().length > 0 && s.length <= 1000))
const integer = S.Number.check(S.makeFilter((n) => Number.isSafeInteger(n) && n >= 0))
const server = S.Struct({
  host_id: text,
  instance_id: text,
  started_at: text,
  pid: integer,
  api_revision: integer,
  session_count: integer,
})
const identity = S.Struct({ namespace: text, key: text, occurrence: text })
const registry = S.Struct({ units: S.Array(identity) })
const issue = S.Struct({
  id: text,
  state: S.Literals(['unknown', 'action']),
  owner: text,
  reason: text,
  next: text,
})
const report = S.Struct({ asOf: text, status: S.Literals(['EXCEPTIONS', 'CLEAR']), exceptions: S.Array(issue) })
const inventory = S.Struct({
  revision: text,
  packs: S.Array(text),
  counts: S.Array(S.Struct({ kind: text, revision: text, total: integer })),
})

function unknown(source: string, detail: string): Observation {
  return { source, status: 'unknown', detail }
}
async function readRex(): Promise<Observation> {
  const { source, read } = m5Rex('server.status')
  try {
    const result = S.decodeUnknownSync(server)(JSON.parse(await read(8000)))
    requireThat(
      result.pid && result.api_revision && Date.parse(result.started_at) <= Date.now() + 60000,
      'Invalid status.',
    )
    return {
      source,
      status: 'ok',
      detail: 'M5 · API ' + result.api_revision + ' · ' + result.session_count + ' sessions',
      evidence: result,
    }
  } catch {
    return unknown(source, 'M5 did not supply a verifiable server status.')
  }
}
async function readRegistry(): Promise<Observation> {
  const args = ['status', '--list', '--json'],
    source = 'rivet-unit ' + args.join(' ')
  try {
    const { units } = S.decodeUnknownSync(registry)(JSON.parse(await runRead('rivet-unit', args, 12000)))
    const ids = new Set(units.map((r) => JSON.stringify([r.namespace, r.key])))
    requireThat(ids.size === units.length, 'Ambiguous work registry.')
    return {
      source,
      status: 'ok',
      detail: units.length + ' work references visible. Read one occurrence for delivery evidence.',
    }
  } catch {
    return unknown(source, 'No verified WorkUnit registry response.')
  }
}
async function readExceptions(): Promise<Observation> {
  const args = ['exceptions', '--latest', '--json'],
    source = 'rivet-unit ' + args.join(' ')
  try {
    // Exit 1 is the reporter's exception signal. Its timestamp and shape still have to hold.
    const { asOf, exceptions, status } = S.decodeUnknownSync(report)(
      JSON.parse(await runRead('rivet-unit', args, 12000, [0, 1])),
    )
    requireThat(
      status === (exceptions.length ? 'EXCEPTIONS' : 'CLEAR') &&
        new Set(exceptions.map((x) => x.id)).size === exceptions.length,
      'Contradictory report.',
    )
    const age = Date.now() - Date.parse(asOf)
    if (!Number.isFinite(age) || age < -60000 || age > 22 * 60000)
      return unknown(source, 'Exception report outside its freshness window · ' + single(asOf, 40))
    const evidence = {
      asOf,
      exceptions: exceptions.map((e) => ({
        ...e,
        id: single(e.id),
        owner: single(e.owner),
        reason: single(e.reason),
        next: single(e.next),
      })),
    }
    const action = exceptions.filter((x) => x.state === 'action')
    if (!exceptions.length)
      return { status: 'ok', source, detail: 'No exceptions in the report at ' + asOf + '.', evidence }
    return {
      status: action.length ? 'attention' : 'unknown',
      source,
      detail:
        action.length +
        ' flagged · ' +
        (exceptions.length - action.length) +
        ' unknown · ' +
        asOf +
        (action.length
          ? '\n  ' +
            action
              .slice(0, 4)
              .map((x) => single(x.id))
              .join(', ')
          : ''),
      evidence,
    }
  } catch {
    return unknown(source, 'No valid current exception report.')
  }
}
async function readExecutor(): Promise<Observation[]> {
  const source = 'Executor member · agent-core-skills / packs'
  const connection: Observation[] = []
  try {
    const { withMember } = await import('./executor.ts')
    const data = S.decodeUnknownSync(inventory)(
      await withMember((m) => {
        if (m.protocol && /^20\d{2}-\d{2}-\d{2}$/.test(m.protocol)) {
          const version =
            m.reportedVersion && /^\d+\.\d+\.\d+([-+][\w.-]{1,60})?$/.test(m.reportedVersion)
              ? m.reportedVersion
              : undefined
          connection.push({
            source: 'Executor · MCP initialize',
            status: 'ok',
            detail:
              'Negotiated MCP ' +
              m.protocol +
              (version ? ' · serverInfo ' + version + ' (MCP implementation only)' : '') +
              '. No event subscription requested.',
            evidence: { protocol: m.protocol, reportedVersion: version, events: 'unverified' },
          })
        }
        return m.inventory()
      }),
    )
    const { counts, revision, packs } = data
    const kinds = [...new Set(catalog.items.map((x) => x.kind))]
    requireThat(
      /^[\da-f]{40}$/.test(revision) &&
        counts.length === kinds.length &&
        kinds.every((k) => counts.some((c) => c.kind === k && c.revision === revision)) &&
        packs.length &&
        new Set(packs).size === packs.length &&
        packs.every((p) => /^[a-z0-9-]{1,100}$/.test(p)),
      'Inconsistent catalog.',
    )
    const matched =
      revision === catalog.revision &&
      counts.every((c) => catalog.items.filter((x) => x.kind === c.kind).length === c.total)
    return [
      ...connection,
      { source, status: 'ok', detail: 'Member catalog reachable · ' + packs.join(', '), evidence: data },
      {
        source: 'Local data/catalog.json compared with discoverPrimitives',
        status: matched ? 'ok' : 'attention',
        detail:
          (matched ? 'Matched ' : 'Pin differs · gateway ') +
          revision.slice(0, 12) +
          ' · ' +
          counts.map((c) => c.total + ' ' + c.kind).join(', '),
      },
    ]
  } catch {
    return [
      ...connection,
      unknown(source, 'No complete member catalog evidence. Local pack selection still works.'),
    ]
  }
}

export async function oracle(args: string[]): Promise<Answer> {
  exactArgs(args, 1, 'const oracle rex|rivet|executor')
  const domain = args[0]
  let observations: Observation[], owner: string, next: string, limit: string
  switch (domain) {
    case 'rex': {
      owner = 'M5 · Rex'
      const local = await readRex()
      observations = [local]
      limit = 'M5 only. A live server does not prove the intended view, current occurrence or delivery.'
      next =
        local.status === 'ok'
          ? 'Use const resume to read the same work from either surface.'
          : 'Check the M5 socket before relying on Rex. Read the work independently.'
      break
    }
    case 'rivet': {
      owner = 'M5 · Rivet'
      observations = await Promise.all([readRegistry(), readExceptions()])
      limit = 'The scheduled report covers the fleet. It cannot settle one unit or authorize a repair.'
      next =
        observations[1].status === 'attention'
          ? 'Check flagged receipts and intentional pauses with the owning orchestrator. Use --json for the source details.'
          : observations.some((o) => o.status === 'unknown')
            ? 'Recheck the unavailable source before claiming coverage. Use const work KEY for the affected work.'
            : 'Read the precise work and running revision before claiming delivery.'
      break
    }
    case 'executor': {
      owner = 'M5 · Executor'
      observations = await readExecutor()
      limit =
        'This client reads the catalog. Executor documents events against the 2026-07-28 draft. This check cannot establish delivery.'
      next = observations.some((o) => o.status === 'unknown')
        ? 'Check the M5 member route and local tunnel. Do not change the pin.'
        : observations.some((o) => o.status === 'attention')
          ? 'Review the gateway revision against Agent Core before changing the local pin.'
          : 'Use const guide KIND/ID for a verified text or const releases to compare published versions.'
      break
    }
    default:
      throw new StudioError('Choose rex, rivet or executor.')
  }
  const data = { domain, observedAt: new Date().toISOString(), owner, observations, limit, next }
  return {
    data,
    text: [
      owner + ' · ' + data.observedAt,
      ...observations.map((o) => o.status.toUpperCase() + ' · ' + o.detail + '\n  ' + o.source),
      limit,
      'Next · ' + next,
    ].join('\n'),
  }
}
