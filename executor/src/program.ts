import { requireThat } from './io.ts'

export const unit = {
  namespace: 'default',
  key: 'constellation-s0-studio',
  occurrence: 'hssx3xom9r03bwv66k8nr6eudrcl00',
}
export const tracks = {
  identity: {
    name: 'Work identity',
    stages: [
      'A reference identifies one occurrence. An owner records the result.',
      'Recover the exact authorized job, accepted decisions and next owner in another harness. Check completion, landing and running state separately.',
      'Resolve one event revision across the approved sources. A late guest count cannot reopen a settled request.',
      'Use the same reference rules for an appointment and a parts delay. Replace the source adapter.',
      'Preserve evidence through upgrades, restores and export. A customer can reconstruct an old decision.',
    ],
  },
  method: {
    name: 'Effort & methods',
    stages: [
      'Made Well supplies the grammar. Choose effort within each phase and discipline independently.',
      'A Deep brainstorm can end with a clearer idea. For authorized delivery, Rivet carries the chosen methods and evidence between agents.',
      'Compare two counts, assess department impact or coordinate approvals. Keep the event and owner fixed.',
      'Swap an industry cartridge. Preserve the caller’s contract and pin the selected implementation.',
      'Ship compatible versions, a change record and a tested path back to the previous method.',
    ],
  },
  authority: {
    name: 'Access & proof',
    stages: [
      'Name the required primitive and what must hold where the work runs.',
      'The agent chooses an available method and checks that the tool runs on this host. The host must demonstrate any required interception.',
      'Constrain visibility by role and event. An approval for an old revision cannot release the current one.',
      'Prove organization isolation and revocation on every supported route. Do not inherit studio credentials.',
      'Publish supported host combinations, prove rollback and give administrators an independent audit trail.',
    ],
  },
  stewardship: {
    name: 'Oracle stewardship',
    stages: [
      'Every observation needs an owner, time, source, scope and a way to recognize missing evidence.',
      'Start with a bottleneck in real work. Check Rex, Rivet and Executor for broken routes, stale guidance and measurable improvements.',
      'A sales steward identifies stale event procedures, duplicate records and the owner of a correction.',
      'Make stewardship replaceable by domain. Change the sources and owners while retaining the evidence format.',
      'Give each supported release an owner, a recovery procedure and a plan for retiring superseded capabilities.',
    ],
  },
  concierge: {
    name: 'Concierge & context',
    stages: [
      'The person asks for an outcome. Work identity and decisions travel with the request.',
      'Move between Ghostty and Rex on M5 without pasting a brief, naming a skill or relaying an agent’s question.',
      'Rodeo in Arc can use authorized business context from Fascia. Keep source identities and department permissions intact.',
      'Install a customer’s interface, names and sources independently. Keep business vocabulary outside the grammar.',
      'An administrator can move or remove the installation and retain useful work history.',
    ],
  },
}
export type Track = keyof typeof tracks
export type Status = 'planned' | 'in progress' | 'built' | 'verified' | 'waiting'
type Milestone = {
  id: string
  title: string
  track: Track
  owner: string
  outcome: string
  acceptance: string
  depends: string[]
  command?: string
}
type Phase = {
  id: string
  edition: string
  name: string
  scope: string
  gate: string
  workflow?: { stages: { name: string; purpose: string }[]; boundary: string }
  steps: Milestone[]
}
function step(
  id: string,
  title: string,
  track: Track,
  owner: string,
  outcome: string,
  acceptance: string,
  depends: string[],
  command?: string,
): Milestone {
  return { id, title, track, owner, outcome, acceptance, depends, command }
}
const studio = 'M5 · Studio'
const layout: Phase[] = [
  {
    id: 'foundation',
    edition: '00',
    name: 'Foundation',
    scope: 'One grammar for work in any discipline.',
    gate: 'Preserve the contracts in every installation. Check each new binding where it runs.',
    steps: [
      step(
        'F1',
        'Keep the work grammar independent',
        'method',
        'Made Well',
        'A method can stand alone or contain other methods. Light, Focused and Deep are useful presets. No preset dictates a fixed number of steps.',
        'Trace a change of effort to its component address. Preserve the inputs, promised result and evidence of the work.',
        [],
      ),
      step(
        'F2',
        'Keep all nine primitives',
        'authority',
        'Agent Core',
        'Preserve what must be true for directives, rules, skills, commands, tools, hooks, MCP servers, subagents and plugins.',
        'List each contract exactly once. A skill on disk cannot count as a guard against a prohibited write.',
        [],
        'const primitives',
      ),
      step(
        'F3',
        'Separate delivery from its display',
        'identity',
        'Rivet & Rex',
        'Rex is the multiplexer of work. Rivet keeps the durable record and evidence. Closing a terminal leaves the delivery verdict intact.',
        'A missing or conflicting reference stays unknown. Recover the same occurrence from a fresh process and distinguish DONE, LANDED and LIVE.',
        [],
        'const resume',
      ),
      step(
        'F4',
        'Name the owner of each observation',
        'stewardship',
        'Studio platform',
        'A reported version, a successful connection and a proven behavior settle different questions.',
        'Retain partial information and dates. Unavailable or stale evidence cannot establish health. Name the next responsible owner.',
        ['F3'],
        'const oracle rivet',
      ),
    ],
  },
  {
    id: 'studio',
    edition: 'V1',
    name: 'Studio',
    scope: 'Give one brief per priority. Let agents carry the handoffs.',
    gate: 'S3 can start as soon as S1 passes. S2 leads to S4 on a separate path. Made Well on Rivet is the Studio priority. The standalone MCP effort is paused and remains a future product option.',
    workflow: {
      stages: [
        { name: 'Brainstorm', purpose: 'Give raw material shape. A clearer idea can be the whole outcome.' },
        {
          name: 'Discovery',
          purpose: 'Check the evidence and decide what belongs in scope.',
        },
        { name: 'Delivery', purpose: 'Explore approaches, plan, implement and verify the agreed change.' },
        {
          name: 'Landing',
          purpose: 'Integrate the result, confirm what reached its destination and report back.',
        },
      ],
      boundary:
        'Light, Focused and Deep set effort within a phase. Even a Deep brainstorm creates no to-do or task and runs no tests. Continue only as far as the brief calls for.',
    },
    steps: [
      step(
        '0.1',
        'Set the studio boundary',
        'method',
        studio,
        'Preserve the original intent, name the dependencies and keep client delivery independent.',
        'The private studio has a reviewed scope, a pinned dossier and a route through Infinity, productization and release.',
        ['F1', 'F2'],
      ),
      step(
        '0.2',
        'Recover the same work',
        'identity',
        studio,
        'Answer “Did this reach the running system?” from a new session. Keep only the namespace, key and occurrence.',
        'A fresh read identifies the original occurrence. A reused key cannot replace it. Partial runtime evidence stays unknown even after landing.',
        ['0.1', 'F3'],
        'const resume',
      ),
      step(
        '0.3',
        'Choose a pack by discipline',
        'method',
        studio,
        'Use a single studio skill across harnesses. Select only the methods the situation needs and retrieve verified text through Executor.',
        'The same skill is discoverable on four hosts. A Focused invoice can use Light UX and Deep backend. Selection grants no authority.',
        ['0.2', 'F2'],
        'const pack invoice --effort focused --discipline ux=light --discipline backend=deep',
      ),
      step(
        '0.4',
        'Check the systems behind the work',
        'stewardship',
        studio,
        'Use the Rex, Rivet and Executor Oracles on demand. Check whether releases change something this installation depends upon.',
        'Report independent sources, freshness, gaps and the owner. Read published channels without upgrading or making background requests.',
        ['0.2', 'F4'],
        'const releases',
      ),
      step(
        '0.5',
        'Follow the build through release',
        'concierge',
        studio,
        'See the evidence behind a milestone and follow what carries forward. Explore how changing one discipline affects the work.',
        'Reach the same step from the CLI and the map. Navigate by keyboard and on a narrow display. A planned customer outcome stays planned.',
        ['0.3', '0.4'],
        'const plan 0.2',
      ),
      step(
        '0.6',
        'Accept the local installation',
        'authority',
        studio,
        'Recover a real record outside this repository, verify all owned links and leave the rest of the machine alone.',
        'A clean launch works, removal preserves unrelated files, and the scoped release retains its record after temporary resources disappear.',
        ['0.5'],
        'const resume',
      ),
      step(
        'S1',
        'Resume without repeating the brief',
        'concierge',
        'Studio field use',
        'Start with an authorized job in Ghostty. Switch to another harness in Rex on M5. The agent recovers the exact Rivet record, accepted decisions, their sources and the next owner. Keep open questions distinct from decisions.',
        'With two projects open, go both ways. Require zero pasted prompts, repeated briefs, relayed messages or duplicate starts. Check the occurrence and delivery evidence. Count lookups, operator interventions and incorrect status claims.',
        ['0.6'],
      ),
      step(
        'S2',
        'Let the agent choose a working tool',
        'authority',
        'Studio harness owners',
        'Keep simple work native. When a job needs more, the agent finds the right skill or tool through Executor and verifies it on the current host. Start with a large file on M5.',
        'Get a cited excerpt through local Big File without a tool hint or manual setup. Catch stale instructions. On each chosen host, prove checkout safety blocks a prohibited write before it happens, demonstrate an equivalent guard or mark the route unsupported.',
        ['0.6', 'F2'],
      ),
      step(
        'S3',
        'Run independent priorities in parallel',
        'method',
        'Made Well runtime owner',
        'Use Made Well on Rivet for two independent, approved coding priorities. The orchestrator selects the harnesses and returns results through Rex. Questions go to the spawner. Only the orchestrator can ask you for a decision.',
        'Show overlapping progress with no manual routing or duplicate work. Hold one job while the other advances. A brainstorm alone must leave the queue unchanged. Record requested and effective effort by discipline, pinned methods, deviations, evidence and successor inputs. Replay retains the pins.',
        ['0.3', 'S1'],
      ),
      step(
        'S4',
        'Prove a change saves operator time',
        'stewardship',
        'Studio platform',
        'Have the Oracles trace a repeated interruption to a broken, redundant or hard-to-find capability. Compare one relevant release in isolation with the installed route and a competent native approach.',
        'For the same verified result, measure manual steps and operator time first, then tokens, spend and elapsed time including retries. Quantify any 100× claim. Prove access parity and rollback. If events help, check duplicate, late and missing events against the authoritative record.',
        ['0.4', 'S2'],
      ),
    ],
  },
  {
    id: 'infinity',
    edition: 'V2',
    name: 'Infinity',
    scope: 'Turn one guest-count change into a clear handoff.',
    gate: 'Requires an Infinity owner, a permitted example and agreed access boundaries. No client traffic from Studio.',
    steps: [
      step(
        'I1',
        'Agree on one source and two roles',
        'authority',
        'Infinity workflow owner',
        'Select an event and two approved revisions. Identify who may see which fields and who owns the handoff.',
        'Staff confirm a permitted example, redaction rules, the authoritative revision and a way back to the current workflow.',
        ['S1', 'S2'],
      ),
      step(
        '1.1',
        'Reconcile one guest count',
        'identity',
        'Infinity event owner',
        'Answer “What does this guest count change affect?” Keep the latest approved event revision visible across the handoff.',
        'Ignore an older or duplicate update. Hide restricted amounts. A real staff member can identify the next owner and an obsolete approval cannot release a newer revision.',
        ['I1', '0.2'],
      ),
      step(
        'I2',
        'Coordinate the affected departments',
        'method',
        'Infinity department leads',
        'Extend a comparison into a focused impact review or deeper approval flow without asking for the event again.',
        'Each affected owner sees one request and can resolve it. A superseding change cancels or replaces stale obligations with a visible reason.',
        ['1.1', 'S3'],
      ),
      step(
        'I3',
        'Put the answer inside Arc',
        'concierge',
        'Arc & Infinity owners',
        'Use Rodeo as one possible front door. Resolve approved identities and vocabulary through Fascia while keeping original systems authoritative.',
        'Two permitted roles see the same revision, different protected details and a consistent next action. Staff validate the journey in their own app.',
        ['I2'],
      ),
      step(
        'I4',
        'Review stale sales procedures',
        'stewardship',
        'Infinity sales owner',
        'Identify duplicate or superseded procedures and the people who depend on them.',
        'The business owner reviews a proposed correction, affected consumers and restore path. No silent retirement.',
        ['I3', 'S4'],
      ),
    ],
  },
  {
    id: 'product',
    edition: 'V3',
    name: 'Product',
    scope: 'Change the industry without rewriting the grammar.',
    gate: 'A second adopter must establish its own outcomes, sources and access.',
    steps: [
      step(
        'P1',
        'Extract the repeatable installation',
        'authority',
        'Product engineering',
        'Separate the organization’s data, identities, capabilities and entry point from reusable work definitions.',
        'A clean install contains no studio paths, customer identities or shared credentials. A revoked route stops granting access.',
        ['I3', 'S2'],
      ),
      step(
        '2.1',
        'Transfer to a service appointment',
        'identity',
        'Second organization',
        'A delayed part replaces the event change. Use the organization’s own scheduling and fulfillment records.',
        'Receiving the same delay twice creates one reschedule request. A customer can reconstruct the decision with no access to Studio or Infinity.',
        ['P1', '1.1'],
      ),
      step(
        'P2',
        'Exchange a cartridge safely',
        'method',
        'Product engineering',
        'Package methods with versions, provenance, required primitives and compatibility. Evaluate distribution through a marketplace.',
        'Swap a nested method, prove its contract and restore the prior version. Historical work remains explainable.',
        ['2.1', 'S3'],
      ),
      step(
        'P3',
        'Offer a customer-owned concierge',
        'concierge',
        'Product experience',
        'Let each customer choose the names, interface and domain vocabulary that fit its people.',
        'Replace the surface and provider without changing the coordination rules. Users can resume only their own approved work.',
        ['2.1', 'I3'],
      ),
      step(
        'P4',
        'Transfer ongoing stewardship',
        'stewardship',
        'Product operations',
        'Replace sales-specific knowledge with the adopter’s own sources, release policies and service owners.',
        'One consequential exception reaches the right owner once. Stale evidence is visible and a correction is reversible.',
        ['P3', 'I4'],
      ),
    ],
  },
  {
    id: 'release',
    edition: 'GA',
    name: 'Release',
    scope: 'Prove a customer can operate and recover the product.',
    gate: 'Publication and commercial terms require an explicit launch decision.',
    steps: [
      step(
        'R1',
        'Define the supported release',
        'method',
        'Release engineering',
        'Pin a reproducible candidate with a supported host matrix and versioned methods.',
        'An independent installer can reproduce the candidate and distinguish supported, unverified and unavailable routes.',
        ['P2', 'P3'],
      ),
      step(
        'R2',
        'Prove recovery and exit',
        'identity',
        'Customer administrator',
        'Make an interrupted upgrade, export and removal survivable.',
        'Restore a prior version, re-open a historical result, export its records and remove the installation without stranded resources.',
        ['R1'],
      ),
      step(
        'R3',
        'Establish operating ownership',
        'stewardship',
        'Business & support leads',
        'Document service limits, evidence retention, support, operating costs and release responsibilities.',
        'Support can recognize a missed delivery, reach its owner, recover the job and account for its cost.',
        ['P4', 'R2'],
      ),
      step(
        '3.1',
        'Decide on release',
        'authority',
        'Operator & customer owner',
        'A new customer completes a real outcome under its own policies and can keep operating independently.',
        'Collect customer acceptance, support and business sign-offs plus explicit launch authority. Retain rollback and withdrawal paths.',
        ['R3'],
      ),
    ],
  },
]

type Receipt = { status: Status; evidence: string[] }
const verified = (...evidence: string[]): Receipt => ({ status: 'verified', evidence })
const receipts: Record<string, Receipt> = {
  F1: verified(
    'Made Well ccd729d · FOUNDATION.md lines 19–31 and 50–54 and src/composition.ts. Contract reviewed. Runtime adoption remains S3.',
  ),
  F2: verified(
    'Agent Core 51d4ef3 · README.md and checkout-safety plugin.',
    'Studio 3a9872d · nine distinct contracts checked in test/select.test.ts.',
  ),
  F3: verified('Studio 3b26b7c · rejected a changed occurrence and kept partial runtime state unknown.'),
  F4: verified('Studio 9918a1e · on-demand reports checked with real and unavailable sources.'),
  '0.1': verified(
    'Scope 3492c5c · docs/briefs/constellation/00-scope.md.',
    'Journal b6c28a3 · one WorkUnit bound to six checks.',
  ),
  '0.2': verified(
    'Studio 3b26b7c · six work checks and a real cross-process read.',
    'madewell-agent-seeds had no deployment. rivet-candidate-origin had landed with partial runtime evidence.',
  ),
  '0.3': verified(
    'Studio 3a9872d · 18 checks. Codex, Claude Code, OpenCode and Pi discovered the shared skill.',
    'Agent Core 47fb58a · 133 entries and 399 text references. Executor returned verified content across multiple pages.',
  ),
  '0.4': verified(
    'Studio 9918a1e · 14 observer and release checks.',
    '12 Dec 2026 · Rex API 24 on both hosts, Rivet engine 3.1.3 and Executor member catalog matched. Fleet gaps were visible.',
  ),
  '0.5': verified(
    'Studio f4c712f · offline plan and Chrome keyboard journeys at 1440, 390 and 320 pixels.',
    'All five views of transfer leave field acceptance with each new owner.',
  ),
  '0.6': verified(
    'Studio e642a99 · 45 scoped checks. Verified removal, reinstallation and a clean launch. See docs/PROOF.md.',
    '12 Dec 2026 17:10 UTC · the installation unit released. After Rex cleanup, Pi and the M5 command recovered the same occurrence with DONE yes and LANDED/LIVE N/A.',
  ),
}

export function program() {
  const seen = new Set<string>()
  const phases = layout.map((p) => {
    const steps = p.steps.map((s) => {
      const r = receipts[s.id] ?? { status: 'planned' as Status, evidence: [] }
      requireThat(!seen.has(s.id) && s.depends.every((d) => seen.has(d)), 'Invalid dependency for ' + s.id)
      if (r.status === 'verified')
        requireThat(
          r.evidence.length &&
            r.evidence.every((e) => e.trim()) &&
            s.depends.every((d) => receipts[d]?.status === 'verified'),
          'Missing proof for ' + s.id,
        )
      seen.add(s.id)
      return { ...s, ...r }
    })
    const next =
      steps.find((s) => s.status === 'in progress') ??
      steps.find((s) => s.status === 'planned' && s.depends.every((d) => receipts[d]?.status === 'verified'))
    return {
      ...p,
      steps,
      next: next?.id ?? null,
      verified: steps.filter((s) => s.status === 'verified').length,
      total: steps.length,
    }
  })
  requireThat(
    Object.keys(receipts).every((k) => seen.has(k)) &&
      Object.values(tracks).every((t) => t.stages.length === phases.length),
    'Orphaned evidence or transfer.',
  )
  return { unit, tracks, phases }
}
export type Program = ReturnType<typeof program>
