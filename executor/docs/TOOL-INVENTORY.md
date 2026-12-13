# The search and mapping tools on M5

**12 December 2026 · Local recovery audit** · [Field guide](../Field-Guide.html#tools) · [Agent reference](TOUCHPOINTS.md)

**You can ask “Where does this happen?”** The agent should decide whether the best answer comes from a filename, a literal, an index, a call graph or a small slice of one file. The names below are for the person maintaining that capability. There is nothing here to memorize.

## Big File survived

**Current path** · Use `tools.source.bigfile` through [Executor](../workspace/executor.ts). [The local parser](../workspace/bigfile.ts) returns bounded answers without sending the source file off M5. The older standalone package `@agent-core/bigfile-mcp` 0.1.0 is archived. The following table records its original recovery test.

A temporary local MCP client started the existing Bun server over private standard input and output. The only code it opened for this check was a synthetic **30,000-line TypeScript file** (450,002 bytes). All seven operations answered in one process.

| Observation | Actual answer |
| --- | --- |
| Load and stats | TypeScript, 30,000 lines, two symbols |
| Locate the distinctive string | Line 27,502 inside `Example.reconcile` |
| Filter symbols and reverse lookup | Method at 27,501–27,503. Enclosing path `Example → reconcile` |
| Read that method | Three lines containing the target |
| Request 1,500 lines and 500 search hits | 400 lines and 200 hits returned |

The file stayed in the local parser. The client received bounded results. The count limits do not cap bytes on very long individual lines. The parser declares PHP, JavaScript, TypeScript and TSX. This run exercised TypeScript only. It establishes a working local implementation. It did not register a server or prove any agent automatically calls it.

**Your memory of a programmable workspace has a source.** The package description and parser header refer to a JavaScript scratchpad. The [Strudel project](../../../strudel/README.md) also has a `feat/code-mode` branch at `b017406`. Its `src/executor.ts:1–19` runs JavaScript in QuickJS and `src/connectors.ts:1–15` describes Big File as a connector. The recovered MCP service advertises seven bounded operations, with no general code evaluator. I found no evidence of a Python entry in this version or of a working end-to-end Strudel connection today.

### What came across to Executor

The live Agent Core catalog returned [`skills/navigating-big-files`](../../primitives/skills/navigating-big-files/SKILL.md) at `47fb58a64719949567f76ad25d44e7c6aa6ee982`. The Studio reader verified its SHA-256. The skill describes the seven operations. The connected Executor member returned no matching executable Big File tool or connection. Queries for `bigfile` and `bigfile_load` both returned zero tools.

The separate Amp and Strudel integrations were retired. The [older Pi snapshot](../../../evals/specs/bigfile-tool.ts.snapshot) preserves the earlier design. Use the single Executor action above.

## The original bundle

At Agent Core `51d4ef3`, `primitives/plugins/code-search/PLUGIN.md` grouped **rg, fd, Coraline, ColGrep, Composto and the navigating-big-files skill**. Commit `ba24e8f` removed the bundle manifest. All five CLIs still resolve on M5. Their pinned guides still read through Executor. A command resolving on PATH does not establish index freshness, coverage, model selection or support on Hive.

| What the agent needs | Surviving route on M5 | Evidence and limits |
| --- | --- | --- |
| Find a filename or exact string | [fd](../../primitives/tools/fd/TOOL.md) and [rg](../../primitives/tools/rg/TOOL.md) · `/opt/homebrew/bin/` | Both commands resolve. Both gateway guides returned. Use this path first for exact evidence. |
| Find an idea with unknown wording | [ColGrep](../../primitives/tools/colgrep/TOOL.md) · `~/.cargo/bin/colgrep` | Cargo metadata 1.2.0. Semantic and hybrid search. Confirm scope before indexing. |
| Find callers, callees and impact | [Coraline](../../primitives/tools/coraline/TOOL.md) · `~/.cargo/bin/coraline` | Cargo metadata 0.8.3. [Source](../../../source/coraline/README.md) and existing repository index directories were present. Index contents and freshness unverified. |
| Map the shape of a file or directory | [Composto](../../primitives/tools/composto/TOOL.md) · `/opt/homebrew/bin/composto` and `composto-mcp` | Installed package `composto-ai` 0.3.0. A compact structural view loses details. Read the original slice before an edit. |
| Find a region inside a huge file | [Big File method](../../primitives/skills/navigating-big-files/SKILL.md) · local server above | Runtime proved in isolation. The method is discoverable through Executor. The server still needs a permitted host binding. |

**Further useful finds.** [ast-grep](../../primitives/tools/ast-grep/TOOL.md) supports syntax patterns and [Phpactor](../../primitives/tools/phpactor/TOOL.md) covers type-aware PHP references. Both resolve on M5. [Pickbrain](../../primitives/tools/pickbrain/TOOL.md) searches past sessions, [Vein](../../primitives/tools/vein/TOOL.md) inspects agent behavior and [Slim](../../primitives/tools/slim/TOOL.md) compresses command output. [Ground](../../primitives/tools/ground/TOOL.md), [Spine](../../primitives/tools/spine/TOOL.md) and [Latch](../../primitives/tools/latch/TOOL.md) concern repository intake, records and waiting. All eight commands resolved and all eight guides were retrievable. No transcript or client index was queried. The adjacent `~/.local/bin/assay` and [recall notes](../../../briefs/assay-recall/NEXT-STEPS.md) concern measurement of memory propagation. Assay is outside the current tool catalog.

## The database and old routers

- **KotaDB** is the strongest match for “CodaDB.” [`~/kotadb`](../../../kotadb/README.md) is the operator fork `jcbbge/kotadb` with upstream `jayminwest/kotadb`. The local branch contains `412b1e5` (FTS5 and workspace behavior), `cf165f8` (index exclusions) and `e9ff0d4` (loopback binding). It was one commit ahead of the locally recorded origin and had an existing lockfile change. No fetch or edits. I found local index artifacts and an adapter that is now archived. The old `com.kotadb.server` service was absent from the M5 user launch domain. The [retirement record](../../../archive/agent-core-distro-cut-2026-10-12/tools-README.md) and project note agree on retirement in August but give different days. Source survived. A separate clean-room replacement was not established.
- The former **smart_search** OpenCode plugin and Pi routing guide are archived. Use the [shared search tools](../workspace/search.ts) through Executor.
- **Strudel** separately indexed the agent’s own tools and skills. That addresses method discovery. A code graph answers a different question about the target repository. Preserve the distinction when rebuilding the experience.

## What is worth carrying forward

Start with one task an agent can recognize, “Find the method that handles this case in a huge file.” Let the agent choose the smallest useful operation. Keep the actual file and parsing beside the authorized workspace. A generic remote Executor connection cannot establish access to a file on M5 or in a worker. Make the capability available only for the assigned root, with a response byte limit as well as count limits. Expose the bounded result through an approved adapter, then prove the actual agent can select it unprompted. Do not forward unrestricted local paths to a remote server.

The recovered library gives us a much smaller first step than restoring every historical router or restarting KotaDB. The original grouping is a useful recipe. This audit installed nothing, started no persistent service and changed no connection.

### Scope and reproducibility

This was a targeted Mac inventory, not a disk image. It covered project and tool names under the home directory to depth nine with dependencies, caches and private areas excluded, selected source and package metadata, installed command paths, selected registration keys, local Git history and the current Executor member’s tool and connection catalog. The saved-research launcher pointed at an absent local module, `~/rivet-agents/src/m5-research-cli.ts`. Direct source inspection supplied the evidence instead. Other accounts, deleted history, all possible project overrides, and general service health remain outside this result. See [guide verification](GUIDE-PROOF.md) for cleanup.
