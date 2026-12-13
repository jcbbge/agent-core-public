import source from '../../data/made-well.json' with { type: 'json' }
import { draft, method } from './card.ts'
import { routeId } from './grammar.ts'
import type { Pack } from '../packs.ts'

// These are selection and review prompts. Composition in the runtime remains
// Foundation + protocol, exact role, verbatim pinned method, assignment, generated schema.
const briefs: Record<
  string,
  [address: string, decision: string, challenge: string, pressure: string, proof: string, aliases?: string[]]
> = {
  'bs-explore': [
    '/brainstorm',
    'Inspect the strongest thread in the supplied read-only material during absent-mode exploration. Keep it a lead.',
    'Separate the constraint you found from intent actually stated.',
    'Distinguish a competing explanation using only provisioned material. The default is Light. No companion methods are available here.',
    'A supported lead, caveat, anchors and actual effort. No new ask.',
    ['absent mode', 'explore'],
  ],
  'bs-seed': [
    '/brainstorm',
    'Group distinct to-dos without losing qualifications, shared spans or later corrections.',
    'Check half-open UTF-8 byte spans in the original raw.txt, including whitespace, repeated text and multibyte characters.',
    'Union seed and uncovered spans over the full original byte range. Explain each uncovered span and stop on broken source order.',
    'Anchored seeds, reasoned uncovered spans and complete byte coverage. No task decomposition.',
    ['seed'],
  ],
  'bs-answer': [
    '/brainstorm',
    'Resolve each numbered question from the asking to-do against its own seed.',
    'Track relevant corrections and cite which earlier assertion they supersede.',
    'Separate shared facts from a neighboring seed’s preferences. Retain contradictory evidence if it still changes the answer.',
    'A cited answer per number or the missing decision for the spawner.',
  ],
  'td-declare': [
    '/discovery/declare',
    'Bind the seed’s actual language to the requested outcome and every exclusion.',
    'Protect grants and stated proof requirements already supplied by the seed.',
    'Find one superficially similar result that would still miss the request. Keep the decisive wording.',
    'A durable declaration usable for comparison with existing work.',
  ],
  'td-lookfirst': [
    '/discovery/look-first',
    'Compare observed behavior with the declaration, open-work snapshot and history.',
    'Separate shipped capability, partial coverage, touching work and absence of evidence.',
    'Check the strongest apparent match against a missing clause, actual revision and limits of the supplied search.',
    'Facts that change classification, with precise gaps and locators.',
  ],
  'td-classify': [
    '/discovery/classify',
    'Account for every original intent before disposing of any clause.',
    'Check what remains unsatisfied even when a similar feature exists.',
    'Reconstruct corrected or overlapping clauses while preserving their original identities.',
    'A residual obligation or justified disposition for each source identity.',
  ],
  'td-lenses': [
    '/discovery/lenses',
    'Apply the supplied developer, user and agent experience matrices to each delegated choice.',
    'Name who pays for the preferred route and what failure looks like to that person.',
    'Trace a cost displaced onto another participant and assign the obligation that absorbs it.',
    'A reasoned choice for candidate shaping within all explicit constraints.',
  ],
  'td-onething': [
    '/discovery/one-thing',
    'Define the observable result of each candidate and its ownership.',
    'Distinguish independently useful preparation from the benefit it enables.',
    'Trace overlapping output promises and uncovered requirements back to an accountable candidate.',
    'Candidate identities, condition owners, artifacts and bound questions.',
  ],
  'td-route': [
    '/discovery/route',
    'Make each consumer name the prerequisite it cannot proceed without.',
    'Separate work-time external needs from spawner-owned missing facts. Ask the latter through NQ.',
    'Find the smallest cycle or inconsistent promise. Preserve all independent branches.',
    'An acyclic graph over every supplied candidate or the exact conflicting chain.',
  ],
  'td-confirm': [
    '/discovery/confirm',
    'Check the handoff from the receiving task’s perspective against the accepted graph.',
    'Require identity and edge equality. Distinguish a work-time dependency from a missing fact the spawner can provide now.',
    'Localize revision to td-onething or td-route only. An earlier-step problem requires a blocking question.',
    'A faithful projection, a permitted revision target or a numbered question.',
  ],
  'td-answer': [
    '/discovery',
    'Resolve the task’s question from the confirmed record. Choose answer, amend or an evidenced prerequisite.',
    'Separate a settled fact from an omission in the handoff. Preserve unrelated conditions and edges.',
    'For spawnFix require a linked pre_existing ruling and a reversible prerequisite. Beyond two prerequisite levels report a hold.',
    'A bounded disposition with exact references, waiting step and resumption condition. Never dispatch it.',
  ],
  'tk-ideation': [
    '/delivery/ideation',
    'Choose one grounded approach that can be challenged without repository access.',
    'Name the existing constraint most likely to change the decision.',
    'Include an inspectable premise, its consequence if wrong and evidence against a viable alternative.',
    'One approach, rationale, success criterion and cited peer packet.',
  ],
  'tk-peer': [
    '/delivery/ideation',
    'Challenge the decisive assumption with a concrete example that could defeat the success criterion.',
    'Ask the ideator every material question in one numbered NQ turn.',
    'Check the sharpened approach against the counterexample while preserving the accepted result.',
    'One improved approach or an explicit missing premise.',
    ['peer', 'challenge'],
  ],
  'tk-planning': [
    '/delivery/planning',
    'Freeze one plan against the present revision with two private projections.',
    'Give implementation an exact product allowance. Give the architect observable behavior and fixtures.',
    'Reconcile every condition across both projections without disclosing sibling material. Specify regression maintenance explicitly.',
    'One versioned plan and mutually private briefs with matching condition ownership.',
  ],
  'tk-implement': [
    '/delivery/implementation',
    'Confine the product change to the fixed private brief and exact file allowance.',
    'Preserve partial work when a planned action no longer fits reality.',
    'For a blocked step retain the concrete observation and the smallest remedy. Preserve unknown proof and avoid adjacent cleanup.',
    'Actual product delta, unresolved proof and any blocked step. No tests, typechecks or verification commands.',
  ],
  'tk-architect': [
    '/delivery/verification',
    'Design blind checks for the assigned conditions. Write only under .mw/checks/<task>/.',
    'Find a plausible wrong result a superficial check would accept. Define an observable distinction without sibling access.',
    'Tie each condition to a deterministic check, file, invocation and expected observation while preserving the private boundary.',
    'A scoped manifest and private check artifacts. Do not run them or inspect implementation.',
    ['test-plan', 'test architect', 'blind checks'],
  ],
  'tk-arbiter': [
    '/delivery/verification',
    'Require a persistent failure on the same candidate after one rerun or an explicitly blocked maker. Reject invalid triggers.',
    'Use preparation, baseline and observed behavior to distinguish bad_test, bad_implementation, environment, pre_existing or undetermined.',
    'Compare the nearest rival. Hold on uncertainty, a second consecutive environment ruling, excessive prerequisite depth or three unsuccessful corrections.',
    'One cause, discriminating evidence and corresponding correction route. The engine alone enforces holds and dispatches.',
    ['arbitrate', 'arbiter'],
  ],
  'ld-return': [
    '/landing',
    'Work only on Learned and Propagated for members of the actual landed batch.',
    'Use the engine’s Delta and Tax unchanged. Separate proposed destinations from recorded updates.',
    'Check attribution across member boundaries. Leave unsupported learning absent and unmeasured values unknown.',
    'Findings and propagation evidence per member, outstanding obligations and sources. No release decision or downstream write.',
  ],
}
export const roles: Record<string, Pack> = {}
for (const role of source.roles) {
  const [address, decision, challenge, pressure, proof, aliases] = briefs[role.id]
  const id = 'mw-' + role.id
  const references = ['agents/FOUNDATION.md', 'agents/protocol.md', role.path]
  const resource = role.method === 'none' ? [] : [method(role.method)]
  roles[id] = draft({
    name: role.title,
    when: decision,
    owner: 'Made Well · ' + role.id,
    role: role.id,
    layer: 'role',
    address,
    aliases: [role.id, ...(aliases ?? [])],
    input: role.slots.join(' '),
    references,
    related: [routeId(address), 'mw-nq', 'mw-contract'],
    axis: 'review',
    light: ['Review the assigned packet against ' + role.id + '. ' + decision, ...resource],
    focused: [challenge],
    deep: [pressure],
    output: proof,
    stop:
      'Role review only. Use only the assigned packet and granted access (' +
      role.vm +
      '). Keep the exact role, protocol, method and generated contract authoritative. No side channels, dispatch or extra tools.',
  })
}
if (Object.keys(briefs).length !== source.roles.length) throw Error('Reconcile changed role set')
