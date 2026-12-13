---
name: rex
description: Find a specific Rex work surface and verify session continuity on M5.
---

# Rex

Rex multiplexes work. On M5 select session-start or session-end from the Agent Core prompt catalog for continuity. Use the local Rex CLI with an explicit host socket, session and block before acting. When a process may serve multiple panes, never infer a target from its environment. Keep VPS Rex outside M5 operations.

On the M5/hive installation, `~/.config/agent-policy/WORKFLOW.md` is the current operating guide.
- Rex is a view and execution surface. Use M5 **Work: Open Work…** or `rivet-unit status KEY --evidence` first; the WorkUnit owns the verdict. DONE, LANDED and LIVE are separate, unknown is not NO, and a missing pane is not missing work. The old task lists are historical.
- Retired with the old rexconfig agent tooling, and not to be used or rebuilt: `agent-send`, `agent-ask`, `agent-open/run/close/role`, `inbox`, `deck`, `note`, `scratch`, `start-work`, `task-view`, seats, Python applets, `rex-orphans` (a reaper).
- Hive projects can have an owned WorkUnit overview and depth-1 tabs. A read does not need to create any tab. Preserve operator panes and verify cleanup for resources you create.
- Everything new is Effect + TypeScript. No Python.
