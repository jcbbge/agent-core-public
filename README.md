# agent-core

Shared optional agent resources. No globally loaded directives or generated harness entrypoints are installed; opening a Rex session or discussing a focus does not prescribe an agent workflow.

- `primitives/skills/` and `primitives/tools/`: optional source material; skills are not linked into harnesses by default.
- `primitives/tools/agent-core-sync/scripts/agent-core-sync`: removes only agent-core-owned generated harness entrypoints and its old process-rule, shortcut and skill links on each host; it preserves unowned settings and hooks.

Current system (2026-11-29): Rivet task lists and work units on hive (`~/rivet-node`, `~/rivet-agents`; `rivet-tasks`, `rivet-unit`), rules in `~/.config/agent-policy/` (EXECUTION.md is CLAUDE.md/AGENTS.md; RESOURCES.md; WORK-UNITS.md), session skills in `~/rexconfig/skills/`. Effect + TypeScript only. The old madewell docs (`~/rivet/app/BRIDGE.md`, `~/rexconfig/docs/rex-rivet.md`) describe a retired system.