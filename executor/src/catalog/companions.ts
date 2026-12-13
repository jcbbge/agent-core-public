import source from '../../data/made-well.json' with { type: 'json' }
import notes from '../../data/skill-index.json' with { type: 'json' }
import { draft, method } from './card.ts'
import type { Pack } from '../packs.ts'

// Optional moves for a portable brainstorm. Exactly one specialist is selected
// at a time. These are never extra tools or extra bodies in a headless role.
const moves: Record<string, [string, string, string, string]> = {
  'ambitious-collaboration': [
    'Name the competent answer and a more valuable outcome it overlooks.',
    'Ground the higher aim in an existing capability.',
    'Inspect the material limit and withdraw the leap if it cannot hold.',
    'A specific opening and its decisive constraint.',
  ],
  'find-the-unlock': [
    'Name one enabling change and the action it would make easier.',
    'Locate the bottleneck and compare the change with adding effort.',
    'Follow an actual example through the change and expose any displaced cost.',
    'The enabling change, mechanism and next discriminating observation.',
  ],
  nonconvergence: [
    'Name the hidden premise repeated across the options.',
    'Generate a mechanism that violates that premise while preserving the outcome.',
    'Trace both mechanisms under the same hard constraint. Discard cosmetic variation.',
    'A genuinely different causal approach and why it might fail.',
  ],
  'right-side-of-the-curve': [
    'State the capability people must keep. Remove one layer from the explanation.',
    'Compare a different representation with the current machinery.',
    'Walk the hardest supported case through the smaller mechanism and recover lost guarantees.',
    'A smallest sufficient mechanism and the cases that set its floor.',
  ],
  'reframing-problems': [
    'Extract the result someone wants and the assumed means.',
    'Offer a frame that allows a materially different route.',
    'Check both frames against the original examples and irreversible constraints.',
    'A useful problem statement and what evidence would favor either frame.',
  ],
  'exploring-possibilities': [
    'Offer possibilities with different mechanisms.',
    'Expose the constraint each relaxes and its corresponding cost.',
    'Use one concrete scenario to distinguish the branches and reveal a missing option.',
    'Distinct branches, tradeoffs and the next useful distinction.',
  ],
  'idea-wizard': [
    'Respect the requested count or the selected method’s batch default. Group genuinely different mechanisms.',
    'Compare candidates against shared criteria and show why the shortlist survives.',
    'Challenge the finalists against the highest-cost failure and revise the ordering.',
    'A traceable shortlist and the reasoning behind the first choice.',
  ],
  'cognitive-approaches': [
    'Make the difficult relationship inspectable in a simple representation.',
    'Check a boundary case that the first representation obscures.',
    'Use a second representation to find what the first hid. Reconcile the two.',
    'An inspectable model and the decision it changes.',
  ],
  'creative-systems-thinking': [
    'Name a mechanism in another field and the job it does.',
    'Map the causal parts and missing conditions to this situation.',
    'Inspect an adverse case where the transfer breaks. Retain only the supported operation.',
    'A transferable operation with explicit limits.',
  ],
  'thinking-systemically': [
    'Trace a recurring outcome to a specific feedback loop, stock or delay.',
    'Locate the shifted burden and a plausible intervention.',
    'Compare short and delayed consequences using the strongest available observations.',
    'A causal loop, leverage point and observation that might disprove it.',
  ],
  ablation: [
    'Remove one contribution in thought. Name what stops working.',
    'Trace who experiences the loss and what is likely to be blamed.',
    'Compare a substitute with the absent and present cases. State the limits of the counterfactual.',
    'The protected outcome and evidence distinguishing the contribution.',
  ],
  'challenging-assumptions': [
    'Identify the premise carrying the conclusion.',
    'Find a plausible contrary case and the evidence needed to choose.',
    'Revisit the recommendation after checking accessible primary evidence.',
    'The hinge, strongest challenge and revised confidence.',
  ],
  'detecting-blind-spots': [
    'Trace one handoff and name whose outcome could disappear.',
    'Separate covered, intentionally excluded, uninspected and uncovered cases.',
    'Follow one failure through recovery and identify evidence that could clear the concern.',
    'A consequential omission or an explicit evidence limit.',
  ],
  'mapping-adjacent-possibilities': [
    'Name the constraint that changed and what is newly possible now.',
    'Separate enabled outcomes from ones still requiring another change.',
    'Trace the most valuable adjacent possibility through a concrete counterexample.',
    'An enabled, conditional and speculative map with a first discriminator.',
  ],
  'synthesizing-insights': [
    'Connect two sourced observations without erasing disagreement.',
    'Check provenance and whether the observations are genuinely independent.',
    'Test the connection against a conflicting primary example. Retain the narrowest warranted conclusion.',
    'A supported relationship, unresolved tension and consequence.',
  ],
  'think-critically': [
    'State the decision criterion and evidence for the strongest contenders.',
    'Treat each alternative to the same adverse case.',
    'Check the premise that could reverse the ranking and make the delegated choice.',
    'A supported choice and the condition that would overturn it.',
  ],
  criticality: [
    'Locate the missing observation or excess of branches preventing progress.',
    'Narrow to one discriminator or open one genuinely absent branch.',
    'Compare what changed in the reasoning against the original point of stagnation.',
    'A useful change to the working conditions and a stop rule.',
  ],
  luck: [
    'Offer one imaginative association using only the supplied details. Label it interpretive.',
    'Separate the observation from the story and supply a different reading.',
    'Keep only a useful question grounded in the material. Avoid prediction and attribution of motives.',
    'An explicitly speculative lead and a way to inspect it.',
  ],
  buoyant: [
    'Identify one workaround tied to a current limitation.',
    'Name the observable capability change that would make it obsolete.',
    'Check the consequences of removal, compatibility and fallback against a real example.',
    'A keep, revisit or retire recommendation with a trigger. No removal.',
  ],
}
export const companions: Record<string, Pack> = {}
const inventory = Object.keys(source.snapshots[0].entries).filter((id) => id !== 'brainstorm')
for (const id of inventory) {
  const [light, focused, deep, output] = moves[id]
  const item = notes.items.find((n) => n.id === id)!
  companions['mw-brainstorm-' + id] = draft({
    layer: 'companion',
    name: item.title,
    owner: 'Portable brainstorm',
    address: '/brainstorm',
    specialist: id,
    when: item.when,
    input: 'A raw lead, supplied material and the obstacle to developing it.',
    light: [light, method(id)],
    focused: [focused],
    deep: [deep],
    output,
    stop: 'Use only this relevant move, then return to the idea. No commitment, work creation or dispatch. Excluded from bs-explore.',
    references: [
      'brainstorm/pack-design.json',
      'brainstorm/skills/brainstorm/references/methods.md',
      'brainstorm/skills/' + id + '/SKILL.md',
    ],
    related: ['mw-brainstorm'],
  })
}
if (inventory.length !== Object.keys(moves).length) throw Error('Reconcile changed brainstorm inventory')
