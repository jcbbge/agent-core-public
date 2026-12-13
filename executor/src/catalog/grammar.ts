import source from '../../data/made-well.json' with { type: 'json' }
import { draft, method } from './card.ts'
import type { Pack } from '../packs.ts'

export const routeId = (address: string) => 'mw-' + (address.split('/').at(-1) || 'work')
export const routes: Record<string, string> = source.routes
export const phase = (a: string) => a.split('/')[1] || 'work'
type Component = [
  address: string,
  name: string,
  when: string,
  input: string,
  light: string,
  focused: string,
  deep: string,
  result: string,
  stop: string,
  aliases?: string[],
]

// Each address can be selected by itself. No loop here schedules its successors.
const components: Component[] = [
  [
    '/',
    'Work',
    'Choose the smallest useful part of the work.',
    'The desired change, supplied material, existing work identity and actual authority.',
    'Locate the unresolved decision. Choose a component or a direct response. Preserve the original aim, exclusions and prior evidence.',
    'Trace a handoff that could lose meaning. Set the requested and permitted effort for each affected discipline and state what it must return.',
    'Follow a disputed condition across the chosen components. Show where an unsupported assumption or failed transfer returns for repair.',
    'Return the selected shape, inputs, effort actually available, next owner and stopping point.',
    'Default choices remain adjustable. Selection grants no permission to capture, promote, execute or release.',
    ['work()', 'composition', 'effort', 'work grammar'],
  ],
  [
    '/brainstorm',
    'Brainstorm',
    'Give rough material a useful shape.',
    'Raw material, stated boundaries and what would make a lead worth pursuing.',
    'Develop one promising lead. Explain how it could work, the limiting uncertainty and the observation that would change your mind.',
    'Use relevant available material. Challenge the assumption that carries the idea and compare a serious alternative or adverse case.',
    'Inspect accessible primary evidence. Use a specific example to separate competing explanations, then revise or withdraw the lead.',
    'Return a formed possibility, mechanism, sources actually inspected, remaining uncertainty and next observation.',
    'Stop at a shaped idea. Do not create work, produce an implementation plan, run tests or dispatch anyone.',
    ['brainstorm()', 'raw idea', 'shape an idea'],
  ],
  [
    '/discovery',
    'Discovery',
    'Turn a chosen intent into coherent options for work.',
    'The selected intent, source anchors, exclusions, earlier decisions and available context.',
    'Account for intent, constraints, current reality and ownership. Form distinct candidates with observable conditions and their true prerequisites.',
    'Compare consequential interpretations against a supplied example. Explain what changes for the candidate or its dependencies.',
    'Trace a difficult relationship through primary material and a failure example. Repair missing ownership or expose a binding gap.',
    'Return a sourced option set, dispositions, dependency graph and bound questions with honest readiness.',
    'A candidate stays a candidate. Stop before promotion or execution.',
    ['discovery()', 'to-do', 'todo'],
  ],
  [
    '/discovery/declare',
    'Declare',
    'Separate the desired result from guesses about how to get there.',
    'A seed, its original statements and corrections.',
    'Extract every explicit outcome, qualifier and exclusion with source spans. Label inferred meaning and preserve intent identities.',
    'Resolve a consequential phrase against earlier decisions or examples. Show why the other reading fails or remains open.',
    'Reconstruct conflicting primary statements in order. Use a concrete desired result to reconcile them or state the precise conflict.',
    'Return an anchored intent ledger, constraints, corrections and material unknowns.',
    'Keep optional leads optional. Do not design a solution or silently widen the ask.',
    ['Declare()', 'declare intent'],
  ],
  [
    '/discovery/look-first',
    'Look first',
    'Find existing work and constraints before proposing change.',
    'Declared outcomes, permitted read-only material, relevant revisions and open-work history.',
    'Find the closest existing behavior or parallel effort. Cite what already works, what is missing and where the search stopped.',
    'Trace one affected consumer or contradictory observation to its consequence for the requested result.',
    'Follow the decisive behavior into primary implementation or history. Compare an adverse example and revise the gap.',
    'Return observations, reuse or conflict candidates, inspected scope, revision and specific gaps.',
    'Read only. A missing index or partial search cannot establish absence.',
    ['lookFirst()', 'lookfirst', 'similar work'],
  ],
  [
    '/discovery/classify',
    'Classify',
    'Tell obligations from observations and suggestions.',
    'Declared intent, current observations and prior dispositions.',
    'Trace each intent to an explicit requirement or a reasoned disposition. Keep evidence, assumptions, optional ideas and decisions distinct.',
    'Check a consequential inference against a correction or example. Record what changes in its wording and provenance.',
    'Trace an overlap or contradiction through source material. Use a counterexample to split obligations or identify an unresolved decision.',
    'Return requirement identities, origins, intent coverage and sourced dispositions.',
    'An observation or test suggestion alone cannot create an obligation.',
    ['classify()', 'disposition'],
  ],
  [
    '/discovery/lenses',
    'Lenses',
    'Choose between alternatives through DX, UX and AX.',
    'The choice, stated requirements, delegated decisions and feasible alternatives.',
    'Give one concrete consequence for developer effort, the user experience and agent work. Record the cost and rationale for the choice.',
    'Compare an alternative under the same requirements. Show what someone experiences when the usual path fails.',
    'Inspect the evidence behind the decisive assumption. Reconsider the choice against the cost of detecting and recovering from failure.',
    'Return the decision, evidence for each experience, unresolved tradeoffs and who can decide.',
    'Respect explicit constraints. A preferred experience cannot grant scope or decide a reserved question.',
    ['Lenses()', 'DX UX AX'],
  ],
  [
    '/discovery/one-thing',
    'One thing',
    'Give each outcome a clear owner and a way to tell it is done.',
    'Intents, requirements, dispositions, existing work, choices, conditions and artifacts.',
    'Group by independently useful result. Give each requirement, condition and artifact an accountable candidate. Bind material questions to affected candidates.',
    'Compare a split or merge against duplicate ownership and the usefulness of an early prerequisite.',
    'Walk a difficult failure through the candidate set. Repair missing owners, circular preparation and promises no one can deliver.',
    'Return coherent candidates, coverage, separately owed preparation, exclusions and bound questions.',
    'Avoid a task per technical layer. Preserve required shared artifacts and pending outcomes.',
    ['oneThing()', 'onething', 'shape candidates'],
  ],
  [
    '/discovery/route',
    'Route',
    'Identify what actually blocks a candidate.',
    'Candidate identities, owners, promises, existing edges, evidence and pending questions.',
    'Draw only necessary directed dependencies. State the producer, consumer, required artifact and reason. Keep independent branches free.',
    'Challenge a shared prerequisite against what its consumer needs. Distinguish information needed later from a real dispatch blocker.',
    'Trace the longest fragile chain through primary evidence and failure cases. Surface cycles, missing promises and the safe point to resume.',
    'Return the complete graph, readiness per candidate, reasons, question bindings and unresolved edges.',
    'No dispatch. A scheduling preference cannot manufacture a dependency.',
    ['route()', 'dependency graph'],
  ],
  [
    '/discovery/confirm',
    'Confirm',
    'Reconcile the complete discovery handoff.',
    'Original seed, intent ledger, requirements, candidates, accepted graph, bindings and promises.',
    'Reconcile all identities, obligations, conditions, artifacts and edges in both directions. Preserve unresolved candidates alongside ready ones.',
    'Use a concrete source example to resolve an ambiguous condition or name the exact mismatch and its owner.',
    'Trace a critical path from source to success and an adverse case. Return unsupported commitments to the responsible step.',
    'Return the reconciled set and unchanged accepted graph, or identify what requires revision and why.',
    'Confirmation does not promote work. Keep answered, unbound and still-blocking questions distinct.',
    ['confirm()', 'discover'],
  ],
  [
    '/delivery',
    'Delivery',
    'Carry a selected outcome through its chosen delivery responsibilities.',
    'One selected result, accepted conditions, handoff, dependencies, authority and exclusions.',
    'Select the owed responsibility. Preserve the candidate identity, evidence requirements and handoff to the next authorized owner.',
    'Examine the interface most likely to lose a condition, ownership or its proof. Reconcile that seam before proceeding.',
    'Trace a dependency through failure, isolation and recovery. Keep evidence tied to the correct version at each transfer.',
    'Return the selected contribution, actual evidence, residual gaps and successor inputs.',
    'Delivery gives no release rights. Keep making and independent proof separate where the assignment requires it.',
    ['delivery()', 'promoted task'],
  ],
  [
    '/delivery/ideation',
    'Ideation',
    'Choose an approach for an accepted outcome.',
    'Confirmed candidate, conditions, permitted observations and hard constraints.',
    'Fit a concrete approach to the existing context. Name a success criterion and the uncertainty most likely to defeat it.',
    'Compare a viable rival under the same constraints and use an adverse case to test the preference.',
    'Investigate the decisive assumption in primary material. Revisit the approach and explain the changed judgment or evidence gap.',
    'Return approach, reasons, success criterion, limits and decisions needed for a fixed brief.',
    'Stay with the selected outcome. Stop before planning or changing the artifact.',
    ['ideation()', 'ideate'],
  ],
  [
    '/delivery/planning',
    'Planning',
    'Leave a maker an executable, fixed brief.',
    'Selected approach, decisions, approved scope, applicable rules and evidence obligations.',
    'Set the base, allowed surfaces, exact actions, artifacts, dependencies, observable conditions, recovery and independent proof. Resolve material choices now.',
    'Trace a consumer or ordering constraint. Specify the contingency and who can take it.',
    'Walk the hardest dependency through a failure and recovery example. Verify that every instruction remains feasible with the assigned inputs.',
    'Return a versioned brief with separate maker and independent check inputs, condition ownership and stop points.',
    'Do not smuggle in an unapproved obligation or leak blind checks to the maker.',
    ['planning()', 'plan', 'fixed brief'],
  ],
  [
    '/delivery/implementation',
    'Implementation',
    'Produce exactly the accepted artifact.',
    'An authorized fixed brief, base, scope, inputs, required outputs and stop conditions.',
    'When assigned to make, follow the fixed brief completely. Keep changes within the allowance and preserve references to what changed.',
    'Record only checkpoints and critical observations specified in the brief. If none are prescribed, report the limit.',
    'For a specified difficult transformation, preserve the required intermediate or recovery evidence. Leave any missing authority explicit.',
    'Return artifact and base references, actual scope, completed instructions, deviations and blocked points.',
    'A Made Well maker never runs tests. Stop on a material omission and ask the spawner. Never self-certify completion.',
    ['implementation()', 'implement', 'maker'],
  ],
  [
    '/delivery/verification',
    'Verification',
    'Determine what the evidence establishes for one exact candidate.',
    'Accepted conditions, base and candidate identity, independent evidence, check scope and allowances.',
    'Reconcile each condition with evidence for this candidate. Identify failures, missing evidence and uncertainty. In Rivet the engine runs the checks.',
    'Consider only authorized adverse cases beyond baseline. Explain which requirement a failure calls into question.',
    'Trace authorized interaction, recovery or reproduction evidence. Distinguish a candidate defect from a check, baseline or environment problem.',
    'Return condition-by-condition findings with exact revisions, proof references and correction owner.',
    'Never widen test scope or self-approve. Route unresolved failures to the spawner for judgment.',
    ['verification()', 'verify', 'proof'],
  ],
  [
    '/landing',
    'Landing',
    'Return what actually changed, what it taught and what it cost.',
    'The landed batch and member IDs, target, prior state, proof, deployment evidence and available measurements.',
    'Reconcile Delta, Learned, Propagated and Tax. Preserve attribution by unit and distinguish recorded delivery, landing and live evidence.',
    'As a proposed review, trace one downstream obligation to its recorded destination. Preserve any missing receipt.',
    'As a proposed review, reconcile conflicting deployment or cost observations across the batch. Name evidence needed to close each gap.',
    'Return four sourced faces, actual release state and outstanding obligations. Record unavailable measurements as unknown.',
    'Inspection alone cannot publish, deploy, propagate or claim a measured zero. Only the base return is sourced.',
    ['landing()', 'return', 'release evidence'],
  ],
]
export const grammar: Record<string, Pack> = {}
for (const [address, name, when, input, light, focused, deep, output, stop, aliases] of components) {
  const id = routeId(address),
    skill = routes[address]
  if (!skill || grammar[id]) throw Error('Invalid address ' + address)
  const methodPath =
    skill === 'brainstorm'
      ? 'brainstorm/skills/brainstorm/SKILL.md'
      : 'skills/method-library/' + skill + '/SKILL.md'
  const conditional = address.endsWith('/implementation')
  const extra =
    address === '/landing'
      ? 'Proposed review only. No separate higher-effort recipe in the source.'
      : conditional
        ? 'Conditional on an explicit fixed brief.'
        : 'Derived from the pinned method.'
  grammar[id] = draft({
    name,
    when,
    input,
    layer: 'grammar',
    address,
    owner: 'Made Well · ' + phase(address),
    references: ['FOUNDATION.md', methodPath],
    aliases,
    light: [light, method(skill)],
    focused: [focused],
    deep: [deep],
    output,
    stop,
    sourceStatus: { light: 'Derived from the pinned method.', focused: extra, deep: extra },
    related: Object.keys(routes)
      .filter((a) => a !== address && a.slice(0, a.lastIndexOf('/')) === (address === '/' ? '' : address))
      .map(routeId),
  })
}
if (Object.keys(routes).length !== components.length) throw Error('Unmapped Made Well address')
