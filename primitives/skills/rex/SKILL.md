---
name: rex
description: Pointer to the current Rex skill. Rex is the terminal control plane (server on hive and M5, app on the M5).
---

# Rex (pointer)

The maintained Rex skill is `~/rexconfig/skills/rex/SKILL.md`, linked into Claude Code as `~/.claude/skills/rex`. Use that one.

Current state (2026-11-29):
- Rex is a view and execution surface only. Work is Rivet work units (`rivet-unit`, see `~/.config/agent-policy/WORK-UNITS.md`); task lists are Rivet `taskList` actors (`rivet-tasks`).
- Retired with the old rexconfig agent tooling, and not to be used or rebuilt: `agent-send`, `agent-ask`, `agent-open/run/close/role`, `inbox`, `deck`, `note`, `scratch`, `start-work`, `task-view`, seats, Python applets, `rex-orphans` (a reaper).
- Hive's Rex config (`~/.config/rex/config.lua`) keeps the leaf plugin, the agents palette, the pane close, documents and the launcher. The work-unit Rex view (one tab per depth-1 task) is foundation item 7, not built yet.
- Everything new is Effect + TypeScript. No Python.
