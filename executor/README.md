# Constellation · Studio

**Constellation is the agent’s workshop.** [The 100× agentic experience](FOUNDATION.md) is our design standard. Give the agent precise tools, room for judgment and the freedom to stay in flow.

[Walk through a session](./Field-Guide.html) · [Read the short version](docs/SESSION.md) · [Open the build plan](./Constellation.html)

**Tell the agent what you want.** In Ghostty, work directly with Codex or Claude Code on M5. In Rex, coordinate the job through your existing roles. Either can be the starting point. The agent should carry the work between them and give you the same answer in both places.

- “Find out why the invoice preview is blank.”
- “Let’s take this into Rex. Keep the same scope.”
- “I’m done for today. Leave it ready to pick up.”
- “What changed while I was away?”

**Rex stays on M5 for Studio.** The [connection diagram](./Field-Guide.html#bridge) shows why reading work from Rivet on Hive needs no VPS Rex connection. The existing orchestration system has separate behavior when creating work.

The [session guide](docs/SESSION.md) separates today’s installed procedures from the proposed automatic behavior. The examples are ordinary language, with no required wording.

The field guide opens offline. **Read** shows the reference for a page and **Discuss** lets you edit a question to bring back to this conversation. Notes stay in the tab until reload. Each reference is a dated copy. The agent checks current status against the actual work record.

[Architecture](docs/ORIGIN.md) · [Adoption decisions](docs/ADOPTION.md) · [Installation evidence](docs/PROOF.md) · [Recovered code tools](docs/TOOL-INVENTORY.md) · [Guide evidence](docs/GUIDE-PROOF.md)

## Agent reference

The [entry-point runbook](docs/TOUCHPOINTS.md) and [agent reference](docs/AGENT-USE.md) describe how to use this setup. Agent Core owns the shared methods. Executor supplies the pinned catalog. The client installer creates no harness skill trees.

| What you need                                            | Shortest path                                                                   |
| -------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Recover the saved work                                   | `const resume`                                                                  |
| Inspect another job without changing the saved reference | `const work KEY`                                                                |
| Explicitly choose the job to carry across sessions       | `const remember KEY`                                                            |
| See the first install separately from future field work  | `const plan studio`                                                             |
| Inspect one decision, its proof and what it enables      | `const plan 0.2`                                                                |
| Update the map with a fresh installation record          | `const map --refresh`                                                           |
| Find an appropriate method                               | `const packs`, `const pack fix --effort focused`                                |
| Verify a specific procedure through Executor             | `const find simplicity-reviewer`, then `const guide skills/simplicity-reviewer` |
| Check a source                                           | `const oracle rex`, `const oracle rivet`, `const oracle executor`               |
| Check published releases and adoption gaps               | `const releases` or `const releases executor`                                   |

Use `--json` on any command. For an exact work reference, pass both `--namespace NS` and `--occurrence ID` with the key. The saved pointer initially identifies this installation. It stores only three identifiers in a mode-0600 file under `~/.local/state/constellation-studio/`. A failed or mismatched read leaves it alone. Each resume asks the WorkUnit for the current answer.

**DONE** is the unit’s verdict. **LANDED** refers to the target branch. **LIVE** requires the applicable deployment or runtime evidence. N/A is an explicit absence of a deployment path. Unknown means the source could not establish the answer. A source failure returns no positive assurance. Inspect each observation in mixed reports, even on a successful command exit.

## How the pieces fit

- The [original design](docs/ORIGIN.md) and `const primitives` preserve Agent Core’s nine installation contracts. A hook must demonstrate the required behavior on the host.
- A **cartridge** supplies a replaceable method within Made Well. A **pack** selects useful contributions for a situation. The local recipes are in [packs.ts](src/packs.ts). The [Executor gateway packs](../primitives/mcp/skill-gateway/gateway.mjs) group Agent Core methods. Selecting either kind of pack grants no authority.
- Light can stay entirely native. Focused can retrieve specific guidance. Deep can use the authorized durable workflow. None of these choices removes mandatory evidence, checks or permissions.
- An **Oracle** reports what its source can establish, when, and who owns the next decision. All three are on demand. To vary the depth independently, use `const pack oracle --effort focused --discipline rex=light --discipline rivet=deep`. The studio adds no observer service, subscription or upgrade job.
- The **concierge** is the familiar agent in the current conversation. A shared policy and one work reference supply the first behavior. A full customer-facing concierge and cross-department context remain later work.

The invoice example keeps the whole job Focused while varying the contribution of each discipline.

```sh
const pack invoice --effort focused --discipline ux=light --discipline backend=deep
```

Try the same choices in **Effort** on the map. Selections produce a plan and references. No invoice is sent. `sales` is a client-free transfer example. The current Made Well runtime remains under its existing owner.

## Maintain the installation

Agent Core owns this client and its credential helper in `~/agent-core/executor/bin`. The former Studio path is a bookmark alias to the same checkout. Keep host connections in their native settings. Never export copies to a personal skills repository or a global skills directory. [Connection details](docs/TOUCHPOINTS.md) cover the supported clients.

```sh
cd ~/agent-core/executor
node bin/install.ts --check
node bin/catalog.ts --check
node bin/skill-inventory.ts --m5
```

`--check` on the installer reports owned, missing or foreign links. To reconstruct the runtime here, use Node 25, `npm ci --ignore-scripts --omit=dev`, then `npm ci --prefix workspace --omit=dev` for the local parser and `node bin/install.ts` for the client links. A developer install for scoped checks includes dev dependencies. The installer only owns two links. The M5 check inspects existing connections without replacing credentials, launching clients or modifying their settings. The gateway index check needs the pinned Agent Core checkout. [Adoption decisions](docs/ADOPTION.md) describe updating it. A standalone map is generated locally by `const map`. It has no live connection and opens offline. Refreshing only re-reads the bound Studio WorkUnit when `--refresh` is supplied. The written evidence and phase counts come from [program.ts](src/program.ts).

The optional CSTL_HOME setting isolates the saved work reference and map. Removing the shared helper disconnects its clients. Retire their bindings before uninstalling it.

## Read the program

The [studio order](docs/plans/constellation-s0-studio.md) covers checks 0.1–0.6. [The dossier](docs/briefs/constellation/00-scope.md) and [ledger](docs/briefs/constellation/STATE.md) separate authorized work from the roadmap. Each future installation needs its own evidence. A verified definition, a local installation and acceptance by a real team answer different questions.
