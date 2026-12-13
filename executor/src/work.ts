import { join } from 'node:path'
import { open } from 'node:fs/promises'
import { constants } from 'node:fs'
import * as Schema from 'effect/Schema'
import { atomic, home, parseFlags, requireThat, runRead, single, StudioError, type Answer } from './io.ts'

const pointer = join(home, 'work.json')
const id = Schema.String.check(Schema.makeFilter((s) => /^[A-Za-z0-9][A-Za-z0-9._:-]{0,199}$/.test(s)))
const tri = Schema.NullOr(Schema.Boolean)
const ref = Schema.Struct({ namespace: id, key: id, occurrence: id })
type Ref = typeof ref.Type
const row = Schema.Struct({
  ...ref.fields,
  source: Schema.Literal('WorkUnit.GetView'),
  observedAt: Schema.String,
  title: Schema.String,
  done: tri,
  landed: tri,
  live: tri,
  landing: Schema.NullOr(Schema.Literals(['queued', 'landing', 'landed', 'failed'])),
  deployment: Schema.Literals([
    'recorded',
    'observed',
    'partial',
    'unknown',
    'no-receipt',
    'not-landed',
    'not-applicable',
    'not-needed',
  ]),
  commit: Schema.NullOr(Schema.String),
  reason: Schema.optional(Schema.String),
  cleanup: Schema.Struct({ state: Schema.String, remaining: Schema.optional(Schema.Number) }),
  next: Schema.Struct({ owner: Schema.String, text: Schema.String }),
  evidence: Schema.optional(
    Schema.Struct({
      release: Schema.NullOr(Schema.String),
      checks: Schema.Array(Schema.Struct({ name: Schema.String, passed: Schema.Boolean })),
      checkedAt: Schema.NullOr(Schema.Number),
      landingReason: Schema.NullOr(Schema.String),
      resources: Schema.NullOr(
        Schema.Array(Schema.Struct({ kind: Schema.String, state: Schema.String, count: Schema.Number })),
      ),
      verifiedCandidate: Schema.NullOr(
        Schema.Struct({
          commit: Schema.String,
          tree: Schema.String,
          attempt: Schema.String,
          image: Schema.String,
        }),
      ),
      landedTree: Schema.NullOr(Schema.String),
    }),
  ),
  runtime: Schema.optional(
    Schema.Array(
      Schema.Struct({
        service: Schema.String,
        state: Schema.String,
        runningRevision: Schema.optional(Schema.NullOr(Schema.String)),
      }),
    ),
  ),
})
type Row = typeof row.Type

async function loadRef(): Promise<Ref> {
  try {
    const handle = await open(pointer, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK)
    try {
      const stat = await handle.stat()
      requireThat(stat.isFile() && stat.size < 2048 && (stat.mode & 0o077) === 0, 'Unsafe reference file.')
      return Schema.decodeUnknownSync(ref)(JSON.parse(await handle.readFile('utf8')))
    } finally {
      await handle.close()
    }
  } catch {
    throw new StudioError('No readable private work reference. Use const remember KEY.')
  }
}

function checkBinding(raw: unknown, want: Partial<Ref>): Row {
  if (raw && typeof raw === 'object' && 'source' in raw && raw.source === null) {
    const reason =
      'reason' in raw && typeof raw.reason === 'string' ? single(raw.reason) : 'No WorkUnit reading.'
    throw new StudioError(
      reason + ' Check the original namespace and occurrence. The saved pointer was left alone.',
    )
  }
  const card = Schema.decodeUnknownSync(row)(raw)
  for (const key of ['key', 'namespace', 'occurrence'] as const) {
    requireThat(
      want[key] === undefined || want[key] === card[key],
      'Different work ' + key + '. Confirm the intended occurrence explicitly.',
    )
  }
  const age = Date.now() - Date.parse(card.observedAt)
  requireThat(Number.isFinite(age) && age >= -60_000 && age < 300_000, 'No fresh observation. Repeat the read.')
  requireThat(
    card.done !== null && card.next.text.trim() && card.next.owner.trim(),
    'Incomplete work observation.',
  )
  requireThat(
    card.live !== true ||
      (card.done && card.landed === true && ['recorded', 'observed'].includes(card.deployment)),
    'Inconsistent runtime evidence.',
  )
  requireThat(
    card.landed !== true || (card.done && card.landing === 'landed'),
    'Inconsistent landing evidence.',
  )
  requireThat(
    card.deployment !== 'not-applicable' || (card.landed === null && card.live === null),
    'Conflicting deployment state.',
  )
  return card
}

export async function getWork(want: Partial<Ref> & { key: string }) {
  for (const v of Object.values(want)) requireThat(Schema.is(id)(v), 'Invalid work identifier.')
  requireThat(!!want.namespace === !!want.occurrence, 'Use --namespace and --occurrence together.')
  const flags =
    want.occurrence && want.namespace ? ['--namespace', want.namespace, '--occurrence', want.occurrence] : []
  const response = await runRead('rivet-unit', ['status', want.key, '--evidence', '--json', ...flags], 24000)
  try {
    return checkBinding(JSON.parse(response), want)
  } catch (e) {
    if (e instanceof StudioError) throw e
    throw new StudioError('The WorkUnit did not return a complete readable status.')
  }
}
function verdict(v: boolean | null, na = false) {
  return v === null ? (na ? 'N/A' : 'UNKNOWN') : v ? 'YES' : 'NO'
}
export function brief(c: Row) {
  const na = c.deployment === 'not-applicable'
  return (
    'DONE ' +
    verdict(c.done) +
    ' · LANDED ' +
    verdict(c.landed, na) +
    ' · LIVE ' +
    verdict(c.live, na) +
    (na ? '' : ' (' + c.deployment + ')')
  )
}
function human(c: Row, save: boolean) {
  const v = c.evidence?.verifiedCandidate
  const lines = [brief(c), single(c.title)]
  if (c.reason) lines.push(single(c.reason))
  if (c.runtime?.length)
    lines.push(
      ...c.runtime.map((r) =>
        single('  ' + r.service + ' · ' + r.state + ' ' + (r.runningRevision?.slice(0, 12) ?? '')),
      ),
    )
  if (v) lines.push(single('Verified candidate ' + v.commit.slice(0, 12) + ' · attempt ' + v.attempt))
  if (c.commit) lines.push(single('Landing commit ' + c.commit.slice(0, 12)))
  if (c.cleanup.state === 'pending') lines.push('Resource cleanup pending.')
  if (c.next.owner !== 'none') lines.push('Next · ' + single(c.next.owner) + ' · ' + single(c.next.text))
  lines.push(
    'WorkUnit.GetView · ' + c.observedAt,
    'const work ' + c.key + ' --namespace ' + c.namespace + ' --occurrence ' + c.occurrence,
  )
  if (save) lines.push('Reference saved. Run const resume from any session on this machine.')
  return lines.join('\n')
}

export async function work(command: string, argv: string[]): Promise<Answer> {
  const { args, opts } = parseFlags(argv, ['--namespace', '--occurrence'])
  const resume = command === 'resume'
  requireThat(resume ? argv.length === 0 : args.length === 1, 'Use const work KEY, remember KEY or resume.')
  const want = resume
    ? await loadRef()
    : {
        key: args[0],
        ...(opts['--namespace'] ? { namespace: opts['--namespace'] } : {}),
        ...(opts['--occurrence'] ? { occurrence: opts['--occurrence'] } : {}),
      }
  const card = await getWork(want)
  const { namespace, key, occurrence } = card
  if (command === 'remember') await atomic(pointer, JSON.stringify({ namespace, key, occurrence }) + '\n')
  return { data: card, text: human(card, command === 'remember') }
}
