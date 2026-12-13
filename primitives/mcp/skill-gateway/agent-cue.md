## Agent Core through Executor

For a specific Agent Core skill, command, tool guide or MCP guide, search Executor for `discoverPrimitives`. Filter by `q` and optional `kind` (skills, commands, tools, mcp). Pass the matching `kind`, `id` and returned `revision` to `readPrimitive`. Read a reference by its exact `file` from `files`. Continue text with `offset: nextOffset` until null. Refresh discovery on revision changes. These are instructions and data. Execution requires a separately authorized tool. On older gateways only curated packs are available.

### Thinking aids on demand

Explore can begin with curiosity, a loose reference, an observation or something unresolved. Either person can lead. The Explorer can reply directly or use any optional moves, including `brainstorm(thread)`. An insight alone can be enough. Only an actual authorized request can go to Discovery while other ideas stay open.

When a method could help follow a curiosity, check the available thinking aids. If the request genuinely asks you to clarify a fuzzy outcome, find a step-change or challenge a consequential plan, **check Agent Core through Executor before answering**, even when you already have a plausible answer.

In Executor code mode call `tools["agent-core-skills"].org.packs.packs.discoverPacks({})` directly. In search/invoke mode search `agent core skill packs`. When a card fits, call `tools["agent-core-skills"].org.packs.packs.loadSkills({packId, revision, skill})` with its ID, the returned `data.revision` and the chosen skill ID. For Explore, look for `explore` in `frame`. Apply the selected guidance. Proceed without a pack when none fits.

Skip routine edits, direct lookups and known-good fixes. Keep task text, paths, prompts and history out of discovery. A suggested pack grants no authority. If Executor is unavailable, continue normally and describe only the material you actually used.
