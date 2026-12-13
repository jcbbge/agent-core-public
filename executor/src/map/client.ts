import type { ViewData } from '../map.ts'
import type { Level } from '../packs.ts'
import type { Track } from '../program.ts'
declare const drawSky: typeof import('./sky.ts').drawSky
declare const positionPhases: typeof import('./sky.ts').positionPhases

const el = (id: string) => document.getElementById(id)!
const all = (selector: string) => document.querySelectorAll<HTMLButtonElement>(selector)
const data: ViewData = JSON.parse(el('data').textContent!)
const { phases, tracks, levels, packs } = data
const list = phases.flatMap((p) => p.steps)
type Step = (typeof list)[number]
type Phase = (typeof phases)[number]
const step = (id: string) => list.find((s) => s.id === id)!
const title = (t: string) => t[0].toUpperCase() + t.slice(1)
const esc = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const stamp = (s: string) =>
  new Date(s).toLocaleString('en-GB', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }) + ' UTC'
const label = (s: string) => '<span class="overline">' + s + '</span>'
const option = (v: string, name: string, current: string) =>
  '<option value="' + v + '" ' + (v === current ? 'selected' : '') + '>' + esc(name) + '</option>'
const command = (cmd: string) =>
  '<button class="command" data-copy="' +
  esc(cmd) +
  '" aria-label="Copy ' +
  esc(cmd) +
  '"><code>' +
  esc(cmd) +
  '</code><span>Copy</span></button>'
const state = (s: Step) => '<span class="state ' + s.status.split(' ')[0] + '">' + title(s.status) + '</span>'
const jump = (id: string) =>
  '<button class="jump" data-jump="' +
  id +
  '">' +
  id +
  ' · ' +
  esc(step(id).title) +
  ' <span aria-hidden="true">↗</span></button>'
const viewNames = ['plan', 'transfer', 'effort', 'guide']
const firstStep = (p: Phase) => p.steps.find((s) => s.id === p.next) ?? p.steps[0]
let phase = phases[1],
  current = firstStep(phase),
  view = 'plan'
let track = current.track

function renderStars() {
  el('stars').innerHTML = phases
    .map(
      (p) =>
        '<button data-phase="' +
        p.id +
        '" class="point ' +
        (p.verified ? 'reached' : 'future') +
        '" aria-label="' +
        p.name +
        ', ' +
        p.verified +
        ' of ' +
        p.total +
        ' verified">' +
        '<span class="star" aria-hidden="true"></span><span class="starName">' +
        p.name +
        '</span><span class="score">' +
        (p.verified ? p.verified + ' / ' + p.total + ' verified' : p.total + ' planned') +
        '</span></button>',
    )
    .join('')
  all('[data-phase]').forEach((b, i) => (b.onclick = () => pickPhase(phases[i])))
  function resize() {
    drawSky(el('sky') as HTMLCanvasElement)
    positionPhases()
  }
  resize()
  let frame = 0
  new ResizeObserver(() => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(resize)
  }).observe(el('stars'))
}

function setView(next: string) {
  if (!viewNames.includes(next)) return
  view = next
  for (const id of viewNames) el(id).hidden = id !== view
  all('[data-view]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === view)))
  all('[data-phase]').forEach((b) =>
    b.setAttribute('aria-pressed', String(b.dataset.phase === phase.id && view === 'plan')),
  )
  if (view === 'transfer') renderTransfer()
  if (view === 'effort' && !el('overall')) renderEffort()
  if (view === 'guide' && !el('guide').children.length) renderGuide()
  const hash = view === 'plan' ? current.id : view === 'transfer' ? view + '-' + track : view
  if (location.hash !== '#' + hash) history.replaceState(null, '', '#' + hash)
}
function pickPhase(p: Phase, s?: Step) {
  phase = p
  const choice = s ?? firstStep(p)
  el('intro').innerHTML =
    '<div><div class="edition">' +
    p.edition +
    '</div><h2>' +
    p.name +
    '</h2><span class="scope">' +
    esc(p.scope) +
    '</span></div>' +
    '<div class="tally"><strong>' +
    p.verified +
    ' / ' +
    p.total +
    '</strong> verified<div class="ticks" aria-hidden="true">' +
    p.steps.map((x) => '<i class="' + x.status.split(' ')[0] + '"></i>').join('') +
    '</div></div>'
  const workflow = el('workflow') as HTMLDetailsElement
  workflow.hidden = !p.workflow
  workflow.open = !!p.workflow && !window.matchMedia('(max-width: 810px)').matches
  workflow.innerHTML = p.workflow
    ? '<summary class="overline">Made Well · Phases &amp; effort</summary><dl>' +
      p.workflow.stages
        .map((stage) => '<div><dt>' + esc(stage.name) + '</dt><dd>' + esc(stage.purpose) + '</dd></div>')
        .join('') +
      '</dl><p>' +
      esc(p.workflow.boundary) +
      '</p>'
    : ''
  // Surface upcoming Studio work first, while preserving dependency order in the program.
  const steps =
    p.id === 'studio'
      ? [...p.steps.filter((x) => x.id.startsWith('S')), ...p.steps.filter((x) => !x.id.startsWith('S'))]
      : p.steps
  el('steps').innerHTML =
    steps
      .map((x, i) => {
        const section =
          i === 0
            ? p.id === 'studio'
              ? 'Field use & integration'
              : 'Milestones'
            : x.id === '0.1'
              ? 'First installation'
              : ''
        return (
          (section ? '<h3>' + section + '</h3>' : '') +
          '<button data-step="' +
          x.id +
          '" class="row"><span class="id">' +
          x.id +
          '</span><span>' +
          esc(x.title) +
          '</span>' +
          state(x) +
          '</button>'
        )
      })
      .join('') +
    '<p class="gate">' +
    esc(p.gate) +
    '</p>'
  all('[data-step]').forEach((b) => (b.onclick = () => showStep(step(b.dataset.step!), true)))
  showStep(choice, false)
}
function showStep(s: Step, reveal: boolean) {
  current = s
  track = s.track
  setView('plan')
  all('[data-step]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.step === s.id)))
  const detail = el('detail')
  detail.innerHTML =
    '<div class="detailTop">' +
    label((phase.next === s.id ? 'Next · ' : 'Milestone ') + s.id) +
    state(s) +
    '</div>' +
    '<h2>' +
    esc(s.title) +
    '</h2><div class="owner">' +
    esc(s.owner) +
    '</div><p class="lead">' +
    esc(s.outcome) +
    '</p>' +
    '<h3>Acceptance</h3><p>' +
    esc(s.acceptance) +
    '</p><h3>Evidence</h3>' +
    (s.evidence.length
      ? '<ul>' + s.evidence.map((e) => '<li>' + esc(e) + '</li>').join('') + '</ul>'
      : '<p>Pending. This milestone needs its own proof.</p>') +
    (s.command ? command(s.command) : '') +
    '<h3>Dependencies</h3><div class="links">' +
    (s.depends.length ? s.depends.map(jump).join('') : 'No earlier milestone.') +
    '</div>' +
    '<button class="follow" data-track="' +
    track +
    '">Follow ' +
    esc(tracks[track].name.toLowerCase()) +
    ' <span aria-hidden="true">→</span></button>'
  if (reveal && window.matchMedia('(max-width: 810px)').matches) detail.scrollIntoView({ block: 'start' })
}
function renderTransfer() {
  const t = tracks[track]
  el('transfer').innerHTML =
    '<div class="intro"><h2>What carries forward</h2><label>Follow <select id="track">' +
    Object.entries(tracks)
      .map(([key, item]) => option(key, item.name, track))
      .join('') +
    '</select></label></div>' +
    '<div class="transferList">' +
    phases
      .map((p, i) => {
        const matches = p.steps.filter((s) => s.track === track)
        return (
          '<div class="transferRow"><div>' +
          label(p.edition) +
          '<h2>' +
          p.name +
          '</h2></div><p>' +
          esc(t.stages[i]) +
          '</p><div class="links">' +
          (matches.length
            ? matches.map((s) => jump(s.id) + state(s)).join('')
            : '<span class="gate">Shared responsibility</span>') +
          '</div></div>'
        )
      })
      .join('') +
    '</div><p class="gate">Each installation needs its own evidence, permissions and owner. Follow a milestone to inspect its acceptance test.</p>'
  el('track').onchange = (e) => {
    track = (e.target as HTMLSelectElement).value as Track
    setView('transfer')
    el('track').focus()
  }
}
let packId = 'invoice',
  preset: Level = 'focused'
let overrides: Record<string, Level> = { ux: 'light', backend: 'deep' }
const partName = (name: string) =>
  (
    ({ ux: 'UX research', ui: 'UI design', api: 'API design', backend: 'Backend delivery' }) as Record<
      string,
      string
    >
  )[name] ?? title(name)
const choices = (v: string) => levels.map((x) => option(x, title(x), v)).join('')
function renderEffort() {
  el('effort').innerHTML =
    '<div class="intro"><h2>Explore effort by discipline</h2>' +
    label('Preview only · nothing runs') +
    '</div>' +
    '<p class="effort-note">Effort applies within a phase. A Deep brainstorm can stop with a clearer idea. The preview command includes every displayed override, including example settings.</p>' +
    '<div class="controls"><label>Pack<select id="pack">' +
    Object.entries(packs)
      .map(([id, p]) => option(id, p.name, packId))
      .join('') +
    '</select></label><label>Overall effort<select id="overall">' +
    choices(preset) +
    '</select></label>' +
    '<button class="jump" id="inherit">Use overall effort for all</button></div>' +
    '<div id="parts"></div><div id="contract" aria-live="polite"></div>'
  el('pack').onchange = (e) => {
    packId = (e.target as HTMLSelectElement).value
    overrides = {}
    renderParts()
  }
  el('overall').onchange = (e) => {
    preset = (e.target as HTMLSelectElement).value as Level
    renderParts()
  }
  el('inherit').onclick = () => {
    overrides = {}
    renderParts()
  }
  renderParts()
}
function renderParts() {
  const pack = packs[packId]
  const args = ['const pack ' + packId + ' --effort ' + preset]
  el('parts').innerHTML = Object.entries(pack.parts)
    .map(([name, options]) => {
      const local = overrides[name],
        effective = local ?? preset
      if (local) args.push('--discipline ' + name + '=' + local)
      const [action, ...refs] = options[effective]
      return (
        '<div class="part"><label for="discipline-' +
        name +
        '">' +
        esc(partName(name)) +
        '</label><select id="discipline-' +
        name +
        '">' +
        option('', 'Inherit · ' + title(preset), local ?? '') +
        choices(local) +
        '</select><div><p>' +
        esc(action) +
        '</p>' +
        (refs.length ? '<p class="refs">' + refs.map(esc).join(' · ') + '</p>' : '') +
        '</div></div>'
      )
    })
    .join('')
  for (const name of Object.keys(pack.parts)) {
    const id = 'discipline-' + name
    el(id).onchange = (e) => {
      const value = (e.target as HTMLSelectElement).value
      if (value) overrides[name] = value as Level
      else delete overrides[name]
      renderParts()
      el(id).focus()
    }
  }
  el('contract').innerHTML =
    '<h3>Required evidence</h3><p>' +
    esc(pack.evidence.join(' ')) +
    '</p><p class="gate">' +
    esc(pack.boundaries.join(' ')) +
    '</p>' +
    command(args.join(' '))
}
function renderGuide() {
  el('guide').innerHTML =
    '<div class="intro"><h2>Field guide</h2>' +
    label('Studio · On demand') +
    '</div>' +
    '<div class="guideGrid"><div><h3>The nine primitives</h3><p>Agent Core names the obligations. Each host has to demonstrate them. Counts refer to indexed guides.</p>' +
    data.primitives
      .map(
        (p) =>
          '<details><summary>' +
          esc(p.name) +
          (p.indexed ? ' <span>' + p.indexed + ' guides</span>' : '') +
          '</summary><p>' +
          esc(p.proof) +
          '</p></details>',
      )
      .join('') +
    '</div>' +
    '<div><h3>Agent reference</h3><p>Describe the outcome in your own words. The agent chooses the tools. Brainstorming can stop at a clearer idea at any effort level.</p>' +
    [
      'const resume',
      'const packs',
      'const find simplicity-reviewer',
      'const guide skills/simplicity-reviewer',
      'const oracle rex',
      'const oracle rivet',
      'const oracle executor',
      'const releases',
    ]
      .map(command)
      .join('') +
    '</div></div>' +
    '<div class="binding"><h3>One source on M5</h3><p>Agent Core owns the shared methods. Executor supplies the pinned catalog. The client installer creates no harness skill trees.</p>' +
    '<p>Studio packs describe situations and effort. The four Agent Core packs on Executor group methods for framing, redesign, critical review and VPS work. Selecting either kind of pack grants no new access.</p></div>'
}
function jumpTo(id: string) {
  const p = phases.find((x) => x.steps.some((s) => s.id === id))
  if (!p) return
  pickPhase(p, step(id))
  el('detail').scrollIntoView({ block: 'nearest' })
  document.querySelector<HTMLButtonElement>('[data-step="' + id + '"]')?.focus({ preventScroll: true })
}
all('[data-view]').forEach((b) => (b.onclick = () => setView(b.dataset.view!)))
document.addEventListener('click', async (e) => {
  const b = (e.target as HTMLElement).closest('button')
  if (!b) return
  if (b.dataset.jump) jumpTo(b.dataset.jump)
  if (b.dataset.track) {
    track = b.dataset.track as Track
    setView('transfer')
    el('track').focus()
  }
  if (b.dataset.copy) {
    const text = b.querySelector('span')!
    try {
      await navigator.clipboard.writeText(b.dataset.copy)
      text.textContent = 'Copied'
      el('announcement').textContent = 'Command copied.'
    } catch {
      const range = document.createRange()
      range.selectNodeContents(b.querySelector('code')!)
      window.getSelection()?.removeAllRanges()
      window.getSelection()?.addRange(range)
      text.textContent = 'Selected'
      el('announcement').textContent = 'Command selected. Use your copy shortcut.'
    }
    setTimeout(() => {
      text.textContent = 'Copy'
      el('announcement').textContent = ''
    }, 2000)
  }
})
el('generated').textContent = stamp(data.generatedAt)
el('timing').textContent = 'Snapshot · ' + stamp(data.generatedAt)
el('observation').innerHTML =
  label('Installation record') +
  '<p>' +
  esc(data.work?.summary ?? 'Offline view · work status not requested.') +
  '</p>' +
  '<p class="refs">' +
  esc(data.unit.key) +
  (data.work?.observedAt ? ' · ' + stamp(data.work.observedAt) : '') +
  '</p>'
el('refresh').innerHTML = label('Refresh in a terminal') + command('const map --refresh')
const initial = location.hash.slice(1)
renderStars()
pickPhase(phase, current)
if (step(initial)) pickPhase(phases.find((p) => p.steps.some((s) => s.id === initial))!, step(initial))
else if (initial.startsWith('transfer-') && Object.hasOwn(tracks, initial.slice(9))) {
  track = initial.slice(9) as Track
  setView('transfer')
} else if (viewNames.includes(initial)) setView(initial)
