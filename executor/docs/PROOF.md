# Studio 0.1 · Installation evidence

12 December 2026 · M5 · local manual WorkUnit

**Historical installation.** These observations document the original proof. The global skill links have since been removed. [Current M5 connections](TOUCHPOINTS.md) and [the Agent Core client](../README.md) describe the active setup.

| Reference            | Value                                                                                                                                                              |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Namespace and key    | `default / constellation-s0-studio`                                                                                                                                |
| Occurrence           | `hssx3xom9r03bwv66k8nr6eudrcl00`                                                                                                                                   |
| Delivery evidence    | `rivet-unit status constellation-s0-studio --namespace default --occurrence hssx3xom9r03bwv66k8nr6eudrcl00 --evidence`                                             |
| Functional candidate | `e642a993832e369078432105e6aa6e0a0c7c087b` · tree `6c64edbeb7377b56c01b1a431568ee687532d762`                                                                       |
| Source definition    | [Pinned charter](briefs/constellation/00-scope.md) · `3492c5c`                                                                                                     |
| Installation         | `~/.local/bin/cstl` and four links to one skill in this private checkout                                                                                           |
| Reversibility        | Real user-level removal left all five paths empty. Reinstall restored all five. A second install changed zero. Foreign files and symlinks survived isolated tests. |

The operator owns the outcome. Codex on M5 coordinated the manually worked unit, authored the implementation and checked the result. Its separate test author owned the scoped tests. This workflow has no production landing or deployment. The unit verdict, observed install and field use stay separate.

## Work recovery

The first real reference was established before the pack or map work. The existing WorkUnit reader supplied all delivery facts.

| Read                             | Evidence                                                                                                                                                                                                                                                                          |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fresh CLI from another directory | The mode-0600 reference contained only namespace, key and occurrence. A clean launch from `/` with `PATH=/usr/bin:/bin` recovered this exact occurrence.                                                                                                                          |
| Fresh Pi harness                 | Pi 1.7.0, offline RPC startup, no saved session. `get_commands` found `skill:constellation-studio`. Its Bash operation ran the installed resume command at 16:59:24 UTC. It returned this occurrence, one open item and N/A for landing and runtime. No prompt or inference call. |
| Fresh Rex terminal               | Direct M5 launch at 17:05:39 UTC returned the same occurrence and next step. Removed the session. The release check below uses a different process with that session absent.                                                                                                      |
| Inapplicable deployment          | `madewell-agent-seeds` · occurrence `d9jye0a11j6hgxdtdqsh60ew20dl00` returned DONE yes and LANDED/LIVE N/A.                                                                                                                                                                       |
| Missing deployment evidence      | `rivet-candidate-origin` returned DONE and LANDED yes with LIVE unknown. Runtime evidence moved from partial to unknown between reads. Neither became a positive claim.                                                                                                           |
| Wrong occurrence                 | The source returned a null authority with exit zero for a deliberately wrong occurrence. The CLI refused it. The independent reuse check also returned a different but well-formed occurrence and preserved the previous reference.                                               |

The Pi and Rex reads prove explicit resumption across contexts. The roadmap retains field use between two model-driven conversations as S1. This release measured no automatic selection rate or long-term efficiency gain.

## Skill discovery and catalog

| Runtime     | Version on M5 | Evidence                                                                                                           |
| ----------- | ------------- | ------------------------------------------------------------------------------------------------------------------ |
| Codex       | 0.177.1       | App-server `skills/list` returned one enabled match from `~/.agents/skills`.                                       |
| Claude Code | 2.1.346       | The initialization response listed the shared command with normal skill discovery. Bare mode did not enumerate it. |
| OpenCode    | 1.19.0        | `debug skill` listed the exact path under `~/.config/opencode/skills`.                                             |
| Pi          | 1.7.0         | The default loader and the live RPC command list both resolved it under `~/.pi/agent/skills`.                      |

The Claude path is `~/.claude/skills/constellation-studio`. All four resolved to `skills/constellation-studio/SKILL.md`, SHA-256 `018c30a554dbd2b85d84ca9dcd9b6f386152457877cfa8705e6e8f05ebc8a3d7`. No claims about hook enforcement, model choice or other accounts.

The local index and Executor member catalog agreed on `47fb58a64719949567f76ad25d44e7c6aa6ee982`. All 685 files matched the Git tree. The 133 primary entries cover 95 skills, 10 commands, 25 tool guides and three MCP guides. Another 399 text files can be requested by exact relative name. The nine primitive contracts include the five host responsibilities outside this catalog.

The member client read `skills/simplicity-reviewer` with SHA-256 `2fb24c7a8f04be6c55836c8836ea43a49bf3ed325b8ca03366c77a81cbd2fb2b`, the 25-byte `skills/claude-drawing` reference `requirements.txt` and the 740,752-byte main entry. A fresh read followed the byte offsets through the last page and verified the entire digest. See [adoption decisions](ADOPTION.md) for the negotiated protocol, image evidence, current limits and unreleased work.

## Scoped proof

45 distinct tests passed in affected groups. Test counts include the independent negative cases. Repeated checks are counted once. The implementation passed TypeScript checks in this package. The browser proof used a private, offline headless Chrome profile with network interception.

| Area             | Test files under `test/`                                    | Cases | Failure protected against                                                          |
| ---------------- | ----------------------------------------------------------- | ----: | ---------------------------------------------------------------------------------- |
| Reference        | `work.test.ts`                                              |     6 | Lost or retargeted identity, false delivery state                                  |
| Process boundary | `io.test.ts`                                                |     3 | Signal or timeout after printing a valid-looking payload, special exit-one report  |
| Selection        | `select.test.ts` and `effort.test.ts`                       |     6 | Wrong discipline depth, surprise execution, unknown recipe                         |
| Lookup           | `catalog.test.ts` and `guide.test.ts`                       |     9 | Unindexed paths, pin drift, corrupt pages, invalid byte offsets                    |
| Installation     | `install.test.ts`                                           |     5 | Foreign paths, minimal PATH, repeated install and removal                          |
| Oracles          | `observe.test.ts`, `release.test.ts` and `releases.test.ts` |    14 | Stale and conflicting observations, missing connection or denied publication reads |
| Program          | `plan.test.ts` and `map.test.ts`                            |     2 | Inherited completion, uninspectable evidence, keyboard and layout regressions      |

The visual proof compared planned Infinity 1.1 with verified Studio 0.2, followed carryover and exercised the invoice choices at 1440, 390 and 320 pixels. Manual inspection also covered 600, 810, 1100 and 1360 pixels. A connector crossing the mobile Studio label was corrected. The page made no external requests. The snapshot is generated locally and excluded from version control.

## Temporary resources

All IDs below belong to this order. The durable reference, release record, source files, dependencies, skill links and local map are intended outputs.

| Host | Native ID                                                                                                                                     | Evidence                                                                                                   |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| M5   | `session:01a26b37-a827-7a19-b797-616a9c4cc577` · `window:01a26b37-a834-7ad5-8923-a7d203f92506` · `block:01a26b37-a827-7ad9-b2b5-9549383fead5` | Killed at session level. List returned six sessions. Explicit inspection of all three IDs reported absent. |
| Hive | `window:01a26b23-5462-7b91-b7ab-09ddf1c13ed0` · `block:01a26b23-5459-7e36-8793-9d59d3fa4dc7`                                                  | Version inspection completed. Closed the created window and verified neither ID in its parent.             |
| Hive | `window:01a26b23-c20d-78bc-b8e8-90720c33b473` · `block:01a26b23-c20a-722f-9b96-e741ac7fd034`                                                  | Verified image labels. Closed the created window and verified neither ID in its parent.                    |
| Hive | `session:01a26b0d-f334-71c6-a501-ff6fc3d4cb11` · `window:01a26b0d-f337-7c86-a0db-8a9fe3f99cc7`                                                | Managed by the installation WorkUnit.                                                                      |
| Hive | Watcher `block:01a26b0d-f334-741d-975d-6bbc7903151e` · recorder `block:01a26b0d-f426-71ac-89c9-69341b0f2fd3`                                  | Managed children of the same session.                                                                      |

Local discovery probes exited. Codex 83171 and 98213, Claude Code 83183, 83395 and 98225, OpenCode 83190, 83442, 83689 and 98236, Pi 94259 and 99357. The two private OpenCode descriptors were closed and the paths were absent. The interruption fixtures verified their own PIDs absent.

The Chrome checks logged their profile paths and native process lists on every run. Browser roots 92344, 93393, 98023 and 99541 exited with all recorded children. Visual inspection roots 92547, 92715 and 93116 and all children exited. All temporary profiles, captures and fixture directories were removed and verified absent. No additional service, event subscription, watcher or credential was installed.

## Released result

At 17:09 UTC the manually worked WorkUnit released with six items complete, no remaining task and zero pending jobs after cleanup. Its recorded resource evidence listed one session, one window and two blocks reaped. Live inspection by ID on Hive at 17:10 UTC confirmed all four absent. Independent session listings returned to the original counts of six on M5 and seven on Hive. The two separate inspection windows and their blocks had already been closed and verified absent.

With the Rex session gone, both a fresh M5 command at 17:10:13 UTC and a new Pi RPC process at 17:10:13 UTC recovered the same occurrence. Both read **DONE yes · LANDED N/A · LIVE N/A**. The source named no outstanding owner. The user-level installation is verified above. No production release was requested.

The first installation meets all six local checks. Four later Studio field milestones remain planned. The map’s 6/10 count includes both groups. Infinity, product and release have no verified items or active implementation units. The final tag includes the receipt and journal updates. The functional candidate above remains the revision that was inspected before release.
