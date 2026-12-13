# Constellation

_One grammar for work, from a single request to a durable operation._

Design record · 12 December 2026 · Proposed direction for the studio and Infinity

[The 100× agentic experience](../FOUNDATION.md) sets the standard for this design. Constellation is the agent’s workshop. Made Well is the grammar of work. Rex is the multiplexer of work.

**Keep Agent Core’s nine primitives as the vocabulary. Use Made Well to shape the work at every level of effort. Let a pack describe what a job needs. Require the actual host to demonstrate what it can provide.**

This record preserves the design intent. The examples describe a target experience. They do not authorize changes, install hooks or start recurring jobs.

## What belongs to Constellation

Constellation is the working name for the whole. Made Well supplies the domain-independent grammar. The studio comes first, Infinity second, productization third, then release. The same foundations carry forward. Each setting gets its own identity, boundaries and integrations.

The visual direction comes from looking up at the night sky. Use space, quiet, depth and a sense of discovery. Let someone see the whole, follow a relationship, then focus on one piece of work. Keep exact ownership, evidence and status easy to read in a simple list as well.

Two capabilities travel with the design. A **concierge** gives a person a consistent way to ask, act and resume. A **shared understanding of the business** connects records, vocabulary, revisions and ownership across systems. The studio can have a personal concierge. At Infinity, Rodeo and Fascia are the respective references. Future customers can choose their own names, interfaces and sources. Neither client branding nor client data belongs in the reusable foundation.

## One outcome, several disciplines

Made Well is the console in the cartridge analogy. People can bring, replace, combine and share domain methods, including methods nested inside others. A marketplace is a distribution option for that ecosystem. A cartridge describes how a contribution is made. A pack can provision relevant methods, guidance and capabilities. The work record preserves the exact choices used.

**Example · Build a reliable way to email an invoice to a client.** This is one outcome. Software disciplines contribute wherever their judgment is useful. They need not become separate tasks, agents or sequential stages.

| Discipline       | Example effort within a Focused job | Contribution                                                                   |
| ---------------- | ----------------------------------- | ------------------------------------------------------------------------------ |
| UX research      | Light                               | Check the established recipient and confirmation expectations.                 |
| UI design        | Focused                             | Make recipient, invoice revision, send status and recovery clear.              |
| API design       | Focused                             | Specify how a caller distinguishes a pending send from a confirmed result.     |
| Backend delivery | Deep                                | Prove that a lost response followed by a retry cannot create a duplicate send. |

The overall preset supplies a starting point. Each discipline can have an explicit override. Individual methods inside a discipline can vary again. Light might use one existing pattern. Focused might combine a few methods. Deep might activate the full applicable set. The number of components depends on the discipline. Preserve the promised outcome, required controls and evidence at every depth. Show what was requested, what actually ran and why it differed. A routine send through an existing approved feature may need none of the software design work above.

**Current evidence.** Made Well commit `ccd729d` defines recursive cartridges in [Foundation](../../../madewell/FOUNDATION.md) and resolves effort variants by component address in [composition.ts](../../../madewell/src/composition.ts). The resolver preserves the component’s input and output. Overall presets with independent discipline controls, their runtime integration and a marketplace still need separate verification.

## A person asks for an outcome

“The guest count changed. What does that affect?” A good answer depends on what the person needs next. They should be able to start with a fact, request an impact assessment and carry it through resolution without retyping the event, the original question or the accepted decisions.

| Effort  | Experience                                                                                                                          | Sales and events at Infinity                                                                                                                      | Software work in the studio                                                                                                                        |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Light   | The current agent, native instructions and available context. No compulsory lookup or orchestration.                                | Compare two supplied revisions. Identify the change and its source.                                                                               | Explain a failure from a supplied diff. Make a bounded edit when the governing policy permits.                                                     |
| Focused | Bring in a prepared selection of capabilities. Executor makes the relevant resources and authorized operations easy to reach.       | Reconcile the approved order, guest count and downstream requirements. Identify who needs to respond.                                             | Locate the affected caller, consult a relevant method, change the smallest permitted surface and check its owner tests.                            |
| Deep    | Front-load decisions. Carry durable work, dependencies, evidence, recovery and independent acceptance through the applicable gates. | Coordinate required departmental reviews against one revision. Preserve approvals, handle a superseding change and return evidence of resolution. | Ground a cross-package change, settle the plan, split independent making and check design, verify, correct and land under the project's authority. |

These are useful defaults along a continuous dial. A deep investigation can end in a light edit. A five-minute job can need a mandatory approval. Effort changes the depth and composition of work. Authority, privacy, scope and required evidence apply throughout.

Made Well’s default grammar is brainstorm → discovery → delivery → landing. Delivery contains ideation → planning → implementation → verification. Use the components the work calls for. A Light answer may hold the entire relevant shape in one exchange. Deep work makes the decisions and their dependencies explicit. A well-prepared maker should be able to execute without guessing. When reality contradicts the plan, preserve the evidence and send the precise gap to its owner.

## Preserve the nine primitives

The original Agent Core README at commit `51d4ef3` defines an item by what must be true once installed. That principle is the basis for portability.

| Primitive   | What must be true where the work runs                                                                                           |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Directives  | The applicable standing instructions reach the intended agent when it starts.                                                   |
| Rules       | A matching situation brings the relevant rule into scope. Identify separately which rules are enforced.                         |
| Skills      | The agent can retrieve the intended version of the procedure and its required supporting material.                              |
| Commands    | The named entry point resolves to the intended operation in that environment.                                                   |
| Tools       | The executable or service can perform the required operation under the actual identity. A guide establishes only how to use it. |
| Hooks       | The host intercepts the required event at the right time. A required guard must demonstrably prevent a prohibited action.       |
| MCP servers | The connected client can reach the server and use the required capabilities with the intended scope.                            |
| Subagents   | The runtime can delegate the bounded job to an appropriate role and recover the result and evidence.                            |
| Plugins     | Every required component of the named bundle is present and works together.                                                     |

**A pack answers a different question.** Which of these things does this particular job need at this effort? A pack can select one skill, require an entire plugin or combine resources from several domains. It can reuse one resource without copying it. Today's four gateway packs are curated skill lists. The broader design is a proposal.

### The difficult portability case

Take the historical `checkout-safety` plugin. It combined a directive, a version-control rule and a guard. One harness may expose a hook that can refuse a write. A second might only report completed writes. Both can display the rule. Only the first can claim prevention through that hook. A separate workspace boundary could provide equivalent protection if every relevant write goes through it and a rejection is demonstrated. Otherwise use a supported environment or keep the session read-only.

For each meaningful capability, distinguish **declared, available, verified, unsupported and unknown**. Bind the evidence to the relevant host, version, identity and route. Recheck what changed. A model change may affect judgment. A harness change may remove an interception point. An account change may remove access. Requiring every possible combination to be tested upfront would recreate the maintenance burden.

## Give each system one clear responsibility

| System          | Responsibility                                                                                                                     |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Agent Core      | Portable definitions, intended behavior and relationships. Its identity can survive changes to repository layout and distribution. |
| Executor        | Discover and deliver capabilities, connect approved accounts and expose supported operations and events.                           |
| Host or harness | Bind startup instructions, tools, hooks and delegation to real local behavior. Enforce controls at an unavoidable boundary.        |
| Made Well       | Shape intent into a deliverable outcome, with proportionate preparation, acceptance and return.                                    |
| Rivet           | Keep durable work, ownership, decisions, attempts and recovery across interruptions.                                               |
| Rex             | The multiplexer of work. Keep parallel efforts visible and bring the decisions that need attention to the right person.            |
| Fascia          | Resolve Infinity’s business identities, relationships, sources of truth and revisions across applications.                         |
| Rodeo           | Give a person one concierge in Arc. Preserve the person’s access and the owning workflow’s approval requirements.                  |

The studio and Infinity can share the design while retaining separate data, credentials, policies and records. A second company supplies its own nouns, sources of truth, roles, permissions, events and proof of completion. Arc and Fascia remain separately scoped. Any integration between them needs its own authorized boundary.

## Oracles keep a domain fit for use

An Oracle is a continuing responsibility that a pack can equip. It can run on demand, on a relevant change or at a chosen review interval. It needs a reliable record of the prior state. It does not require an agent to stay awake.

| Priority       | Oracle   | Question it should settle                                                                                                                            |
| -------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| First          | Rex      | Can the operator resume the right work, see the current blocker and act once without stale views, extra panes or lost context?                       |
| First          | Rivet    | Is this the correct occurrence and candidate? What evidence establishes DONE, LANDED and LIVE, and is the evidence current?                          |
| Next           | Executor | Which releases or MCP changes address an actual limitation? Which installed host, client, connection and app have demonstrated the behavior?         |
| Domain example | Sales    | Which records or procedures are stale, duplicated or superseded? Who owns the correction, what depends on it and what would prove it safe to retire? |

Light answers one question from current evidence. Focused compares a change with installed reality and isolates its consequences. Deep carries an authorized migration, repair or retirement through verification and recovery. A new release alone is a reason to assess relevance. It grants no authority to deploy.

Keep **published → installed → integrated → proven** separate. Apply the same discipline to deprecation. Check consumers before retiring a capability. For MCP Events, prove what happens when the same message arrives twice, an old revision arrives late or delivery goes quiet. Keep the business record authoritative.

The operator should receive a consequential exception once, with its effect, evidence, owner and smallest remedy. Retain routine evidence quietly. Unknown or stale evidence cannot establish health. Existing Rex and Rivet Oracle skills provide change context. Recurring stewardship and release tracking remain proposed.

## First proof worth doing

1. **Studio.** Ask “Did this change reach the running system?” Use Rex and Rivet together. A completed unit with no deployment proof must never become a green LIVE answer. Close the view and resume from a different harness. Recover the same occurrence, decision and next action without asking the operator to reconstruct it.
2. **Infinity.** Replay a guest-count change on a permitted example. Move from a sourced comparison to cross-department impact and then to a simulated approval handoff. Deliver an older revision after the newer one. Preserve the current count and avoid a second request. Keep restricted data outside the response.
3. **Transfer.** Replace the event with a service appointment and the guest-count change with a delayed part. Identify which definitions change. If the coordination and evidence rules require rewriting, the design still contains assumptions specific to the first organization.

Judge each proof equally on DX, UX and AX. Can the developer add a host without rewriting the domain? Can a person finish without knowing which tools or teams were involved? Can the agent identify its authority, perform the job and prove the result without an unsupported inference? Measure repeated context, manual interventions, unnecessary calls and incorrect completion claims. Skill usage is diagnostic. It is not the objective.

## Source trail

- Original taxonomy and plugin examples in `~/agent-core` at `51d4ef3`, files `README.md`, `primitives/plugins/checkout-safety/PLUGIN.md` and `primitives/plugins/code-search/PLUGIN.md`.
- [Current pack definitions](../../primitives/mcp/skill-gateway/gateway.mjs) · [Discovery cue](../../primitives/mcp/skill-gateway/agent-cue.md) · [Made Well Foundation](../../../madewell/FOUNDATION.md)
- [Rex Oracle](../../../rexconfig/skills/rex-oracle/SKILL.md) · [Rivet Oracle](../../../rexconfig/skills/rivet-oracle/SKILL.md)
- [Fascia direction](../../../infinity/fascia/README.md) · [Rodeo decision](../../../infinity/arc/docs/decisions/2026-12-04-rodeo.md) · [Arc user guidance](../../../infinity/arc/docs/help/rodeo.md)
- [Interactive operating map](../../../Downloads/Operating%20Map.html) · [Directory snapshot](../../../Downloads/Factory%20Directory.html)
