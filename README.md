# agent-core

Shared optional agent resources. No globally loaded directives or generated harness entrypoints are installed; opening a Rex session or discussing a focus does not prescribe an agent workflow.

- `primitives/skills/` and `primitives/tools/`: optional source material; skills are not linked into harnesses by default.
- `primitives/tools/agent-core-sync/scripts/agent-core-sync`: removes only agent-core-owned generated harness entrypoints and its old process-rule, shortcut and skill links on each host; it preserves unowned settings and hooks.

For the M5/hive installation, `~/.config/agent-policy/WORKFLOW.md` is the operator guide. Rex **Work: Open Work…** and `rivet-unit status KEY --evidence` read the WorkUnit: separate DONE, LANDED and LIVE. Archived task lists, panes and reports are not work authority. The installed AGENTS.md/CLAUDE.md and Rivet work orders are managed by the local operator policy, not by these skills.

The curated Agent Core catalog can also be reached through Executor (`agent-core-skills` / `packs`). Discover by situation and load the relevant skill at the returned revision; nothing is activated globally by opening a session. A skill or a connected tool is never execution authority.