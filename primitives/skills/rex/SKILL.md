---
name: rex
description: Pointer to the current Rex skill. Rex is the terminal control plane (server on hive and M5, app on the M5).
---

# Rex (pointer)

The maintained Rex skill is `~/rexconfig/skills/rex/SKILL.md`, linked into Claude Code as `~/.claude/skills/rex`. Use that one.

On the M5/hive installation, `~/.config/agent-policy/WORKFLOW.md` is the current operating guide.
- Rex is a view and execution surface. Use M5 **Work: Open Work…** or `rivet-unit status KEY --evidence` first; the WorkUnit owns the verdict. DONE, LANDED and LIVE are separate, unknown is not NO, and a missing pane is not missing work. The old task lists are historical.
- Retired with the old rexconfig agent tooling, and not to be used or rebuilt: `agent-send`, `agent-ask`, `agent-open/run/close/role`, `inbox`, `deck`, `note`, `scratch`, `start-work`, `task-view`, seats, Python applets, `rex-orphans` (a reaper).
- Hive projects can have an owned WorkUnit overview and depth-1 tabs. A read does not need to create any tab. Preserve operator panes and verify cleanup for resources you create.
- Everything new is Effect + TypeScript. No Python.
