# Agent reference for M5, Hive and Rivet

[Start with the operator experience](SESSION.md) · [Search and mapping inventory](TOOL-INVENTORY.md)

The operator is using Codex in Ghostty on M5. Rex is a separate coordination surface. The examples below are diagnostics for agents and maintainers. Never require the operator to learn a command, select a pack, or repeat a brief just to use the system.

**Studio 0.1 · 12 December 2026 · M5 and Hive**
[Open the interactive field guide](../Field-Guide.html) · [Guide verification](GUIDE-PROOF.md) · [Program map](../Constellation.html)

**For Studio, keep Rex on M5.** This includes direct operations and anything that would attach a remote Rex session on creation. [See the connection diagram](../Field-Guide.html#bridge) or read section 7. A work record can live on Hive while your terminal and Rex server stay on the Mac.

**Use Constellation as the default way to decide how to work.** Keep the current agent, its permitted tools and the system that owns the answer. For “explain this diff” the entire decision can be “Light, use the supplied diff.” For “did it ship?” the agent needs fresh evidence from the right WorkUnit. For a required guard, the host has to prevent the action even if the model forgets the instruction.

Agent Core owns the shared methods. Executor supplies the pinned catalog. The client installer creates no harness skill trees.

## 1 · Identify the agent’s actual host

**Inside an M5 conversation.** Stay in the existing agent. This is an explicit diagnostic example for a maintainer. Ordinary use begins with the request itself.

> Read my saved work. Which occurrence is it? Give me DONE, LANDED, LIVE, the source and the next owner. Leave the saved reference alone.

**At a shell prompt.** The following commands identify the host and the tools available without a model call.

```sh
hostname
command -v const
command -v rivet-unit
```

| Where the command actually runs | What to do now | Who owns the next step |
| --- | --- | --- |
| M5 · Ghostty, a single shell | Run `const resume`, or open your normal agent in the project directory and use the sentence above. | You select the project. The local agent handles the request. Ghostty supplies the terminal. |
| M5 · existing Rex session | Use the same command or sentence in the current pane. For a known unit, use `const work KEY`. | Rex keeps the view. The WorkUnit supplies delivery facts. |
| M5 · Rex planning and coordination | **ORCH: New orchestrator (planning)** scopes work. **CORD: Coordinator for a workload** uses its dossier. Check the dispatch path first. CORD can request Hive Rex. | ORCH owns scope. CORD owns orders, evidence and the handoff. Neither action is needed for a status check. |
| Hive · after `ssh hive`, inside any terminal | Use the native reader below in that shell. For Studio recipes keep your existing M5 conversation. | The login now uses the Linux account, its PATH, policies and tools. |
| Hive · a remote Rex pane, outside Studio scope | Historical route only. A Mac can display a remote process. Use the Rivet reader on M5 to look up that work. | Leave Hive Rex to its authorized owner. Do not inspect it or send input. |
| Rivet · agent, test author or child | The agent calls `unit_view` on its own unit and reads its three orders. Operators can read the explicit reference from either host. | The spawner owns questions. WorkUnit owns the verdict and recovery. |
| Rivet · scheduled report | Check the latest report and its source times with `rivet-reports latest daily-digest` on M5. | The reporter has its own prompt and tools. Reading its report does not trigger a repair. |
| Made Well · one headless role | Use only the supplied assignment, pinned method and permitted inputs. Return the specified outputs and stop. | Its runtime composes and validates the packet. No interactive login is needed. |

`KEY` is a placeholder. The next examples are ready to use. If you only need to **read** the record, stay on M5. There is no need to SSH or create a Rex session. For a palette lookup, the installed M5 module labels it **Unit: Open…**. The operating guide also uses **Work: Open Work…**. The command works independently of palette names.

### A two-minute walkthrough with a real record

On M5, try the first command to see your chosen work. Try the second to read the installation even if somebody has since changed that choice.

```sh
const resume
const work constellation-s0-studio --namespace default --occurrence hssx3xom9r03bwv66k8nr6eudrcl00
```

From M5, the native Rivet command below reads that same installation. It also worked in the earlier Hive inspection. No remote Rex connection is required.

```sh
rivet-unit status constellation-s0-studio --namespace default --occurrence hssx3xom9r03bwv66k8nr6eudrcl00 --evidence
```

Both routes reached `WorkUnit.GetView` for that occurrence. On 12 December the answer was **DONE YES · LANDED N/A · LIVE N/A**. It was a local installation with no production release. Ask “What would justify LIVE yes?” The answer would require applicable runtime evidence for the intended delivery. A green check, a successful SSH connection or a closed tab supplies none.

- **Resume** reads one private bookmark at `~/.local/state/constellation-studio/work.json`, then asks Rivet for a fresh answer. It does not restart a job, switch directories, reconnect a pane or restore chat history.
- **Work** inspects another job without moving that bookmark. In parallel conversations use explicit references. If a key has been reused, require the namespace **and** occurrence. Stop on a mismatch. A failed read is unknown.
- **Remember** is the deliberate write. Only when you want to change the bookmark, use `const remember KEY --namespace NS --occurrence ID` with the verified values. It stores those three identifiers only. One default is shared across M5 panes for this user. It never follows SSH. A separate `CSTL_HOME` isolates another workspace. A worker always uses its own identity.
- **DONE** is the unit’s verdict. **LANDED** describes integration into the target branch. **LIVE** describes the runtime observation. Preserve **NO**, **UNKNOWN** and **N/A** separately. For repository work compare the verified candidate, landed tree and observed runtime. Rebase can change the tree.

## 2 · How an agent finds the method

Use the current conversation. A simple question can end with a native answer. A lookup starts no work.

Codex, Claude Code and Pi use the same HTTP endpoint. OpenCode, Droid, Cursor, Slate, Amp and Claude Desktop use the official Executor client through one shared helper. No separate custom distribution was found in the inspected T3 and Intent settings. Verify the selected provider before claiming a live connection.

The M5 operator policy stays in ~/.config/agent-policy/EXECUTION.md. Native application skills and customer integrations keep their owners. See [agent guidance](AGENT-USE.md).

**Other launchers matter.** In the M5 shell, `cc PROJECT` and `pi PROJECT` select ORCH only for a recognized project. Otherwise they fall through to the original commands, including the C compiler for `cc`. `orch cc PROJECT` and `orch pi PROJECT` are explicit. The Rex CORD action launches `~/.local/bin/claude`. A plain M5 shell here resolves `claude` under Homebrew. Check the actual executable, launch flags, account and cwd for each proof. A role brief, IDE, Cursor (`agent` / `cursor-agent`), custom profile, subagent or bare mode gets no coverage by association. For a local build, design, research or review subagent, the spawner must specify the assignment, available method and evidence. Preserve read-only roles.

**Hive has a separate home.** Before the M5-only clarification, all four model CLIs and `rivet-unit` resolved there. We found no original `cstl` command, checkout or Studio skill in the checked locations. The new `const` name was installed only on M5. Codex, Claude and Pi instruction links there target `~/.config/agent-policy/RESOURCES.md`. OpenCode has its own file. Preserve that resource agreement. Do not point the Linux account at Mac paths or copy a member credential, private bookmark or whole home. A future Linux install needs a compatible launcher, its own authorized connection and discovery checks. The M5 installer alone proves none of that.

## 3 · Choose how much help the job needs

A person asks for an outcome. The agent chooses the smallest adequate method. Made Well supplies a grammar across domains. A cartridge contributes a method. A pack selects relevant pieces for this situation. The host must be able and authorized to run each required piece.

| Situation | Try this | What it proves |
| --- | --- | --- |
| Light · “What changed in this diff?” | Read the supplied diff and cite the lines. | No extra catalog call is needed for an obvious explanation. Existing work rules still apply. |
| Focused · “Why does this button fail?” | `const pack fix --effort focused` | A preview names useful methods, boundaries and proof. No file is changed. |
| Focused · “Review the smallest useful change.” | `const find simplicity-reviewer` then `const guide skills/simplicity-reviewer` | The first searches a local index. The second retrieves a pinned procedure through the authorized Executor route. It does not perform the review. |
| Deep · “Make retries safe after a timeout.” | `const pack invoice --effort focused --discipline ux=light --discipline backend=deep` | Overall Focused, UX Light, UI and API Focused, backend Deep. The owner still has to authorize the work, settle ambiguity and prove duplicate prevention. No invoice is sent. |
| Stewardship · “What changed under us?” | `const oracle rex`, `const oracle rivet`, `const oracle executor` or `const releases executor` | Each is an on-demand observation. Inspect source times, partial answers and unknowns. No background subscription or upgrade starts. |

`const packs` lists seven Studio recipes in [packs.ts](../src/packs.ts). The four curated Agent Core gateway packs (`frame`, `redesign`, `stress`, `vps`) group skills separately. Agent Core defines nine primitives. At the reviewed pin, the gateway indexes skills, commands, tool guides and MCP guides. Directives, rules, hooks, subagents and plugins still need host support. Even an accessible tool guide does not prove a working tool.

## 4 · Where Rivet needs the default

**Current path, traced in source.** ORCH defines the outcome. CORD can turn a dossier into three orders. Rivet stores the work and verification requirements. An agent receives a composed prompt and scoped tools. When it believes it is done, `unit_done` asks the unit to verify it. For repository work the checks run against the pinned candidate. Landing and runtime have separate evidence. A manually worked record such as this guide starts no worker.

| Touch point | Behavior observed in source | Where a future default belongs |
| --- | --- | --- |
| CORD or another root creator | `~/rexconfig/bin/cord:167–202` supplies the process and role text. Other callers can invoke `rivet-unit create` directly. | Put job-specific requirements in the orders. Use a shared composition point for every enrolled agent, including direct creation. A CORD template reaches only CORD callers. |
| Root start and replacement | `~/rivet-node/src/work-unit/live.ts:219–223,423–431,462,574` composes the work order, verification, distinct instructions and unit facts. CORD reload builds a new request at `bin/cord:295–315`. | Bind one version at creation. Check the effective prompt when starting, resuming, reviving or intentionally replacing a run. Preserve the existing run’s pins. |
| Child and independent test author | `src/work.ts:639–663` forwards the supplied child instructions. `src/work-unit/live.ts:496–506` spreads the child settings, then assigns `instructions: workOrder`. That assignment supersedes the separate text. | Preserve the role process explicitly. Put mandatory child requirements in the child work order today. Include the required full test process for test work. Verify the final composed child prompt, including nested children. |
| Pi worker on Hive | In Hive `~/rivet-agents/src/agent-guide.ts:11–15,40–43` and `src/main.ts:173–211`, the shared extension includes the Agent Core cue. Unit, Executor and coding tools are registered separately. | Supply a short role-aware rule once. Keep status bound to `unit_view`. Resolve a method only when needed through a permitted host tool. Verify the actual tool set for each role, including a non-unit Pi actor. |
| Agent shell and proof container | `src/unit-sandbox.ts:1–7,27` puts coding tools in a per-agent container under `/workspace/repo`. The host runs verification separately. | Do not assume either shell sees a login’s PATH, files or Executor connection. Provision only the needed inputs. Keep credentials and personal state outside both. |
| Scheduled reporters | `src/scheduled-main.ts:36,73–90` loads `scheduled-main-roles.ts` at fire time with `reportTools`. The roles are daily digest, postmortem, VPS weekly and VPS monthly. | Provide source, freshness and uncertainty rules in that separate template. Keep reporting read-only. Verify the latest report without firing a job. |
| Made Well roles | [Role report](../../../madewell/agents/REPORT.md) and [protocol](../../../madewell/agents/protocol.md) specify Foundation + protocol, role, pinned method, assignment and output contract. | Translate selected effort into permitted provisioned inputs before spawn. Preserve the private VM, role boundaries, no side channels and existing validator. The drill stays a separate fixture. |

**One concrete failure to catch.** A coordinator can supply the test process in `--agent-instructions` and see the argument in its preview. That preview cannot prove the child received the process. Inspect the final composed instructions after `SpawnChild` and require the test obligations exactly once. In a real unit use `unit_view` for its own orders. Report missing material to the spawner through the unit channel (`unit_tell` for a finding). A maker cannot certify its own work. A reporter cannot take over a repair.

On 12 December at 19:32 UTC, Hive’s user services reported `rivet-node` and `rivet-scheduled` active and `rivet-agents` inactive. That was a point-in-time observation. No worker was started. A working record reader proves that the record can be read. It leaves worker behavior untested. Traces use Hive `rivet-agents 6f0ce31`, both hosts’ `rivet-node dcb70a3`, M5 `rexconfig 3ed5df7` and Made Well `ccd729d`. The local fleet checkout differed from Hive.

## 5 · What “every agent” should mean

**Proposed startup text for an enrolled interactive agent**

> Start with the request, the controlling instructions and the work identity. Use Constellation’s Light, Focused or Deep approach. Answer a self-contained question directly. For a saved Studio job, use the explicit occurrence or the operator’s requested bookmark. For a unit, use its own orders and tools. Fetch only the relevant approved method. Preserve all required controls. If a required capability is missing, stop that action, keep the evidence and tell the spawner. Distinguish a preview, a performed action and a verified outcome.

This short instruction should be visible on every supported start. It does not require every request to invoke a command. Requiring a live network call before an obvious answer wastes time and makes a working local agent dependent on a service. Conversely, if a checkout guard is mandatory, a prompt alone cannot enforce it.

1. **M5 first.** Review a single versioned instruction at the shared policy and the separate OpenCode policy. Check the actual launchers, ORCH, CORD, restricted starts and overrides. Keep Ghostty and Rex free of automatic model launches.
2. **Hive is separate.** Reserve a Linux rollout for its owner. A login, a worker VM and a terminal on that server each have their own environment. Keep the native status reader available on M5.
3. **Rivet by role.** Bind the version to the unit occurrence and the agent’s role at the common composition boundary. Verify a direct root, CORD root, work child, test child, replacement and a restricted reporter independently. A global extension must not broaden an actor’s grants. Keep Made Well integration under its own runtime owner.
4. **Record evidence without transcripts.** For a pilot, capture launch path, role, instruction version, unit reference, requested/effective effort, selected method revision or reason for skipping, action result and source. Retain only the applicable identifiers and decisions. This is a proposed receipt, not an existing telemetry stream.
5. **Require behavior, then expand.** Give two real harnesses the same job without naming the skill in the second. Require the same occurrence, relevant evidence and next owner with no repeated brief. Test an obvious question with zero unnecessary calls, a missing optional method with an honest fallback, a missing mandatory guard with a refusal before any write, a stale read and a mismatched occurrence. Restore the previous cue or adapter version if a route regresses. Preserve prior unit records and launch pins.

No activation is implied by this guide. **S1** is the two-conversation handoff, **S2** proves a host control, **S3** binds effort to a Made Well run and **S4** evaluates a consequential release. They remain planned in [the program](../src/program.ts). The initial six Studio checks are verified separately.

## 6 · Walk the four references together

| Read | Question to bring | What to take away |
| --- | --- | --- |
| [Adoption review](ADOPTION.md) | “If a release exists, do we have the feature?” | Separate published, installed, integrated and proven. The Mac app, Rex server, Rivet engine, worker and Executor member are different observations. For example, [MCP Events](https://modelcontextprotocol.io/extensions/overview) needs a compatible client and server. [Executor documents](https://executor.sh/docs/mcp/events) a draft revision that differs from the one this installation negotiated. A notice prompts an authorized re-read. |
| [Architecture](ORIGIN.md) | “Which pieces travel with the work?” | The grammar, method and evidence requirements travel. The host, identity, access and proof of a working control must be established in that environment. The same approach can describe invoice delivery or a change to an event’s guest count. |
| [User guide](../README.md) | “What can I use before any rollout?” | Resume a record, preview a pack, retrieve one selected method or ask an Oracle. Compare the saved reference against the exact read above. |
| [Verification and cleanup](PROOF.md) | “What survived after every temporary process went away?” | Read the 45 installation checks, discovery evidence and resource IDs. The bookmark, owned links and work record remained. Explicit Pi and Rex reads succeeded. Two independent model conversations selecting the method unaided remain unproven. |

For a release comparison use `const releases` and check each source time. The [reviewed Explore release](https://github.com/UsefulSoftwareCo/executor/releases/tag/executor%402.0.0-beta.89) had per-listing and per-skill limits of 64. The reviewed Agent Core catalog had 95 skills and some larger directories. That comparison concerns Explore. It says nothing about a live gateway losing access. Keep the reviewed source until equivalent coverage is demonstrated.

**Cleanup at the next handoff.** Keep useful sessions and durable records. Record the IDs of anything the task creates. Remove only those resources, at the level created, then re-list live IDs on the right host and verify the children are gone. Re-read the same occurrence after cleanup. A matched session count alone could hide a replacement. This walkthrough’s [own evidence](GUIDE-PROOF.md) is separate from the Studio release.

**Source map.** The [guide order](plans/constellation-guide.md) records the checked paths. The M5 terminal files were `~/.config/ghostty/config`, `~/Library/Application Support/com.mitchellh.ghostty/config.ghostty`, `~/.config/rex/init.lua`, `~/.config/rex/units.lua:229`, `~/.config/orch/shell.zsh` and `~/.config/orch/orch`. See also [ORCH](../../../rexconfig/m5/rex/orch.lua), [CORD](../../../rexconfig/m5/rex/workload.lua), [the work loop](../../../.config/agent-policy/WORKFLOW.md), [the resource agreement](../../../.config/agent-policy/RESOURCES.md), [agent process](../../../.config/agent-policy/AGENT-PROCESS.md), [the WorkUnit reader](../src/work.ts) and [the local launcher](../bin/const). Paths outside this repository refer to the operator’s M5 checkout unless marked Hive. All dated observations may change.

## 7 · What connects Ghostty, Rex and Rivet

**There is no automatic Ghostty-to-Rex conversation bridge.** Codex or Claude Code runs in a shell inside Ghostty. The terminal provides input and output. The agent can call the tools below. No Studio relay watches the terminal, forwards the transcript, types into a pane or auto-launches an agent.

| Question | What actually happens |
| --- | --- |
| Where is the work? | On M5, `const resume` reads the saved namespace, key and occurrence. [Studio](../src/work.ts) invokes `rivet-unit status`. The [M5 launcher](../../../.local/bin/rivet-unit) sends that read through the existing SSH forward from local port 6420 to Hive’s Rivet engine on 7420. The [reader](../../../rivet-node/src/work.ts) checks the occurrence and requests `WorkUnit.GetView`. Neither Rex server participates in this read. |
| Is my Mac’s Rex server responding? | The [Studio selector](../src/rex.ts) passes the local socket to the native Rex CLI. The [status reader](../src/oracle.ts) calls `server.status`. The [version reader](../src/releases.ts) calls `server.version`. Both specify `-S "$HOME/Library/Application Support/rex/server.sock"` and `--autostart=false`. No session, tab or pane is needed. Unknown stays unknown, with no search for another server. |
| When does a tab open? | If the operator selects **View** in the M5 [Unit action](../../../.config/rex/units.lua), lines 77–85 call `rex.session.new_window` in the selected session. It runs the watcher directly with `shell = "none"`. No command is pasted into a shell. Simply reading status does none of this. |
| How does status reach Rex? | A [watcher](../../../rivet-node/src/watch.ts) reads durable events and emits [Program Status](../../../source/rex/docs/pages/build/program-status.md) records via OSC 7501 inside its Rex terminal. [rexrc](../../../rexconfig/bin/rexrc) also writes this format to stdout. Emitting it in Ghostty does not establish that any Rex server received it. |
| Does anything flow back? | In a Rivet-managed Rex session, [the recorder](../../../rivet-node/src/rex-recorder.ts) consumes that session’s native Rex event stream, assigns events to units and skips status echoes. This is existing Rivet integration. It does not mirror the conversation from Ghostty. |

### Why there were two servers

**Hive Rex has been used for Made Well and other work.** The local [build log](../../../handoffs/madewell-rivet-build/LOG.md), lines 180–191, records the Hive actions `mw_resume`, `mw_approve` and `mw_answer`, plus a successful development drill. Lines 282–285 describe other fleet watchers and recorders. That history cannot identify who owns any current session. No current Made Well workload is inferred.

Creating a new work unit is different from reading one. [The installed Rivet source](../../../rivet-node/src/work.ts), lines 13–14 and 603–604, requests a Hive Rex session by default. [CORD](../../../rexconfig/bin/cord) passes a session label at lines 181 and 316. For a separately authorized Studio root that must leave VPS Rex alone, the creator uses `--no-rex`. That suppresses attachment. It does **not** move the Rivet engine to M5 or create an M5 Rex view. Existing units and shared defaults remain unchanged.

The shared [start](../../../rexconfig/skills/starting-m5-session/SKILL.md) and [end](../../../rexconfig/skills/ending-m5-session/SKILL.md) procedures still describe two-host cleanup. Follow the operator’s narrower M5 boundary here. Never infer a fleet all-clear from an M5-only check.

### What happened during this review

Before the M5-only clarification, the guide’s Rivet unit provisioned a managed Hive Rex session. The inspection used four temporary windows there, launched commands with explicit arguments, read only their own output and verified each window and block gone. No input was sent to an existing pane. At 20:12 UTC the earlier two-host diagnostic returned six M5 sessions and eight Hive sessions, including the guide. Those numbers are historical. See the [dated evidence](GUIDE-PROOF.md) for the exact boundary and cleanup.

### What should cross on a future handoff

Carry the project, exact work reference, scope, accepted decisions, proof and next owner. Let the receiving harness re-read the record. Require the same occurrence on both sides before continuing. A private single bookmark is insufficient to choose between two active projects. An automatic conversational handoff remains a field goal.

**The shorthand.** The single M5 client command for agents is `const`.
