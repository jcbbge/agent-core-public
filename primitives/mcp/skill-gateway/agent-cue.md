## Agent Core through Executor

For a specific Agent Core skill, command, tool guide or MCP guide, search Executor for `discoverPrimitives`. Filter by `q` and optional `kind` (skills, commands, tools, mcp). Pass the matching `kind`, `id` and returned `revision` to `readPrimitive`. Read a reference by its exact `file` from `files`. Continue text with `offset: nextOffset` until null. Refresh discovery on revision changes. These are instructions and data. Execution requires a separately authorized tool. On older gateways only curated packs are available.

### Thinking aids on demand

If the request genuinely asks you to clarify a fuzzy outcome, find a step-change, or challenge a consequential plan, **check Agent Core through Executor before answering**. Do this even when you already have a plausible answer: compare it with the available thinking aids. In Executor code mode, call `tools["agent-core-skills"].org.packs.packs.discoverPacks({})` directly; in search/invoke mode, search `agent core skill packs`, not the user's prose. If a card fits, call `tools["agent-core-skills"].org.packs.packs.loadSkills({packId, revision, skill})`: use the card ID, the catalog's `data.revision`, and the chosen skill ID. Apply it; if none fits, proceed without a pack. A suggested pack at handoff is optional and does not grant authority.

Skip for routine edits, direct lookups, and known-good fixes. Do not send prompts or history to the catalog; it accepts no task text. If Executor is unavailable, continue normally and don't claim a skill was loaded.
