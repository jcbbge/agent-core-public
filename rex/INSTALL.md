# Rex configuration

Hive's Rex config is the plain file `~/.config/rex/config.lua` (2026-11-29); M5's is `~/.config/rex/init.lua`.
They are no longer installed from rexconfig. rexconfig's agent commands (`agent-send`, `start-work`, `inbox`, ...)
and its Python were retired. Work runs as Rivet work units (`~/.config/agent-policy/WORK-UNITS.md`).
`rex/tests` holds only the engine-host guard test. This repository does not install Rex config.
