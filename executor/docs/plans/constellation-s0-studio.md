# Constellation · First studio installation

WorkUnit `default / constellation-s0-studio / hssx3xom9r03bwv66k8nr6eudrcl00` · owner M5 · 2026-12-12

## Outcome

Recover the answer to “Did that change reach the running system?” from a different session without re-explaining the job. Know which capabilities work here and how this proof contributes to the next installation. Keep the work grammar domain-independent. New files live in an isolated local repository. No previous installation is a migration target. The first proof uses the existing reader before any additional machinery.

## Source readings

- `~/rivet-node/src/work.ts:382–440` accepts namespace and occurrence, emits an unknown card on failed reads, and separates the current view from follow-up evidence. `~/rivet-node/src/work-unit/done-status.ts:17–36,90–116` defines the JSON. `rivet-unit status madewell-agent-seeds --evidence --json` returned DONE true, deployment not-applicable and the immutable occurrence d9jye0a11j6hgxdtdqsh60ew20dl00. Passing a wrong occurrence returned source null with exit 0. Never trust exit code alone.
- `~/rexconfig/docs/rex-record-api.md:13–22` makes Rex the view. No watcher or new status writer. Read only by explicit target. `~/rexconfig/docs/work-sop.md:11–20` defines the scope, dossier and ledger division.
- `~/agent-core` at 51d4ef3, README.md, original nine primitives. At 47fb58a, `primitives/mcp/skill-gateway/gateway.mjs:7–36` gives the four current packs. Discovery retrieves instructions. An installed guard or a connected execution tool needs separate proof.
- `~/madewell/FOUNDATION.md:19–31,50–54` sets the grammar and recursive effort. `~/Downloads/Work Architecture.md` supplies the Constellation outcome and transfer cases. AM ROUNDUP owns Made Well and its runtime.

## Ordered, bounded acceptance

1. [X] Preserve intent, dependencies and the program map through release. Reconcile the original nine categories and the operator’s priority order.
2. [X] Recover work through Rex and Rivet. Check known, ambiguous and stale evidence, including a re-used key, without borrowing a pane as authority.
3. [X] Install a portable skill and local tools with a safe removal path. Exercise the minimum useful selection on an existing task. Track known runtime support honestly.
4. [X] Provide on-demand Rex, Rivet and Executor stewardship. Prove a failed read cannot turn into an assurance. No background jobs.
5. [X] Give the operator a readable program map and inspectable evidence. Separate phases, transfer, implementation, field proof and outstanding acceptance. Test primary journeys on laptop and narrow displays.
6. [X] Verify the actual M5 installation through a clean invocation. Match the active release to the verified local tree, preserve rollback, remove test resources and inspect the released record.

The [installation record](../PROOF.md) documents the scoped checks, actual host reads, release and cleanup. Later Studio field steps S1–S4 have separate acceptance. Infinity, product and release remain planning boundaries.

## Interfaces for independent verification

Use TypeScript, Node 25 and Effect. Tests invoke `node src/cli.ts` or the installed command. They use private test directories and fake binaries, never modify real host state, and run only for affected modules. Each code step follows its own independent test authoring. This repo is local and private, with no remote.

- `const work KEY [--namespace NS --occurrence ID] [--json]` reads only `rivet-unit status KEY --evidence --json` plus optional reference flags. `const remember KEY [--namespace NS --occurrence ID] [--json]` also stores a single verified pointer. `const resume [--json]` re-reads exactly that namespace, key and occurrence. The caller must explicitly remember a replacement. No automatic status fallback. Store only the three identifiers under `CSTL_HOME` or `~/.local/state/constellation-studio` as private `work.json`. A mismatched, unreadable, incomplete or malformed status, missing pointer or invalid identifier cannot overwrite a pointer. Return nonzero and an explicit unknown. Use PATH for test stubs. No shell interpolation. Valid JSON success output contains the upstream fields namespace, key, occurrence, source, observedAt, done, landed, live, deployment, next and evidence when supplied. Preserve typed nulls. Human output distinguishes YES, NO, N/A and UNKNOWN. Only an explicit not-applicable can yield N/A. Evidence text cannot override status. No mutation of the unit or starting another job.
- `const pack ID [--effort light|focused|deep] [--json]` resolves one plan without running any referenced program. Include identifiers, effort, required resources, boundaries, evidence and owner. Unsupported requests fail explicitly. The three default examples are studio work, a small change and a sales impact review. Deep never grants authority.
- `const oracle rex|rivet|executor [--json]` returns cited observations, time, limits, recommendation and owner without repairs or prompts. Use timeouts and never read credentials. Partial data stays visible.
- `const plan [--json]`, `const map` and the roadmap share a source. An outcome can be planned, in progress, built, verified or waiting. Verification requires evidence. A studio result cannot mark Infinity done. A HTML file can only represent an explicitly dated snapshot. A fresh CLI observation takes precedence.
- `const help` shows the installed entry points. Existing unrelated commands, skills, policies, credentials and application data must remain intact.

A hand-written plan cannot adjudicate a WorkUnit. Keep the final item evidence and real release in the unit and the scoped proof record.
