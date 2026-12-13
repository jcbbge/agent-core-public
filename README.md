# agent-core

**One source, one distribution.** Agent Core owns the shared methods and tools. Executor is the way agents discover and retrieve them. The [M5 client](executor/README.md) lives in this checkout. A harness keeps its native features, operator policy and one connection to Executor. It does not need a second skill tree, custom agent templates or a copy of the client.

- `primitives/skills/`, `primitives/commands/`, `primitives/tools/` and `primitives/mcp/` are the sources for the [Executor catalog and release procedure](primitives/mcp/skill-gateway/README.md). The gateway reads a pinned Git snapshot. The native app export packages skill instructions and text references for Executor hosts with app support.
- `primitives/tools/agent-core-sync/scripts/agent-core-sync`: removes only agent-core-owned generated harness entrypoints and its old process-rule, shortcut and skill links on each host; it preserves unowned settings and hooks.

For the M5/hive installation, `~/.config/agent-policy/WORKFLOW.md` is the operator guide. Rex **Work: Open Work…** and `rivet-unit status KEY --evidence` read the WorkUnit: separate DONE, LANDED and LIVE. Archived task lists, panes and reports are not work authority. The installed AGENTS.md/CLAUDE.md and Rivet work orders are managed by the local operator policy, not by these skills.

The curated Agent Core catalog can also be reached through Executor (`agent-core-skills` / `packs`). Discover by situation and load the relevant skill at the returned revision; nothing is activated globally by opening a session. A skill or a connected tool is never execution authority.
