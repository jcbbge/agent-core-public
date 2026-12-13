import { program, unit, type Program } from './program.ts'
import { brief, getWork } from './work.ts'
import { requireThat, type Answer } from './io.ts'

type Snapshot = { generatedAt: string; work: { observedAt: string | null; summary: string } | null }
export type SnapshotPlan = Program & Snapshot
export async function snapshot(refresh: boolean): Promise<SnapshotPlan> {
  const data = program()
  const work = refresh
    ? await getWork(unit)
        .then((c) => ({ observedAt: c.observedAt, summary: brief(c) }))
        .catch(() => ({ observedAt: null, summary: 'UNKNOWN · No fresh work observation.' }))
    : null
  return { ...data, generatedAt: new Date().toISOString(), work }
}
export async function plan(args: string[]): Promise<Answer> {
  const flags = args.filter((x) => x !== '--refresh')
  requireThat(flags.length <= 1 && args.length - flags.length <= 1, 'Use const plan [PHASE|STEP] [--refresh].')
  const data = await snapshot(args.includes('--refresh'))
  const [id] = flags
  const rows = ['Constellation · Build plan']
  if (data.work) rows.push(data.work.summary + (data.work.observedAt ? ' · ' + data.work.observedAt : ''))
  const specific = data.phases.flatMap((p) => p.steps).find((s) => s.id === id)
  const phases = data.phases.filter((p) => !id || id === p.id || (specific && p.steps.includes(specific)))
  requireThat(phases.length, 'Unknown phase or step. Run const plan.')
  for (const p of phases) {
    rows.push('', p.edition + ' · ' + p.name + ' · ' + p.verified + '/' + p.total + ' verified', p.scope)
    const next = p.steps.find((s) => s.id === p.next)
    if (next && !specific) rows.push('Next · ' + next.id + ' · ' + next.title)
    if (p.workflow && !specific) {
      rows.push(
        'Made Well · ' + p.workflow.stages.map((s) => s.name).join(' → '),
        p.workflow.boundary,
        ...(id ? p.workflow.stages.map((s) => s.name + ' · ' + s.purpose) : []),
      )
    }
    if (!id || (p.workflow && !specific)) rows.push(p.gate)
    if (!id) continue
    for (const s of p.steps) {
      if (specific && s !== specific) continue
      rows.push((s.status === 'verified' ? '[X] ' : '[ ] ') + s.id + '  ' + s.title + ' · ' + s.status)
      if (!specific) continue
      rows.push(
        s.outcome,
        'Owner · ' + s.owner,
        'Requires · ' + (s.depends.join(', ') || 'No earlier milestone.'),
        'Acceptance · ' + s.acceptance,
        ...(s.evidence.length ? s.evidence.map((e) => 'Evidence · ' + e) : ['Evidence · Pending.']),
        ...(s.command ? [s.command] : []),
        '',
        data.tracks[s.track].name,
      )
      data.phases.forEach((phase, i) => rows.push(phase.name + ' · ' + data.tracks[s.track].stages[i]))
    }
  }
  if (!id)
    rows.push(
      '',
      'Open one phase with const plan studio or inspect a step with const plan S1.',
      'Rebuild the local map and check the installation unit with const map --refresh.',
    )
  return { data: specific ?? (id ? phases[0] : data), text: rows.join('\n') }
}
