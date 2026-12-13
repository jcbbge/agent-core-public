# Agent Core through Executor

Agent Core owns the source files. Executor provides discovery and retrieval through MCP. The existing `agent-core-skills` integration serves curated packs. Release 0.2 adds all four primitive kinds under the same connection. Scripts, tool guides and MCP setup instructions are returned as data. Running a program or connecting a memory service requires its own authorized interface.

## Interfaces

- `GET /packs` returns compact cards (three thinking packs and the `vps` role pack) and one full Git revision. The agent can choose a card for a curiosity, a decision, an obstacle or a role, or answer directly without a pack.
- `GET /packs/{packId}?revision=<pin>&skill=<optional-id>` returns one curated member, or the ordered pack if `skill` is omitted. Every body includes its source path, revision and SHA-256. Wrong pins and out-of-scope IDs fail. No arbitrary paths, file listing, scripts, or external fetch.
- `GET /primitives` (`discoverPrimitives`) filters by optional `kind` (`skills`, `commands`, `tools`, `mcp`) and `q` (all words, case insensitive). For another page repeat the query with the returned `revision` and `offset: nextOffset`. Stop at null.
- `GET /primitives/read` (`readPrimitive`) takes the card's `kind`, `id` and the discovery `revision`. The first response includes the entry and a list of available files. Supply an exact `file` from that list to read it. For long text, continue with the same arguments and `offset: nextOffset`. The SHA-256 covers the complete original file. Binary responses carry base64 `data` and byte `size`. A 409 requires fresh discovery and a new read from the beginning.

### Explore and compatibility

Explore can follow a curiosity, fragment, reference, observation or unresolved question. Choose `explore` from the existing `frame` card, or use `discoverPrimitives({ kind: "skills", q: "explore" })` and read that ID at the returned revision. Reframing and opening distinct routes remain available in `frame`. An explicit `loadSkills` request with `packId: "frame"` and `skill: "brainstorm"` still returns the `brainstorm` entry, as does a primitive lookup for that ID. In the current source that entry points to Explore. A previous release keeps its own paths, hashes, instructions and revision checks.

Use `brainstorm(thread)` as one optional conversational move in Explore. A direct answer or an unresolved idea can stay in the current conversation. Only an actual authorized request can go to Discovery. Pack and primitive reads return instructions and grant no authority to act. Keep prompts, history and project paths out of discovery requests.

Use the connected Executor server's `tools.search` to resolve both operation paths. After release, run this in Executor code mode with the ordinary member connection.

```ts
const find = async (name: string) => {
  const { items } = await tools.search({ namespace: "agent-core-skills", query: name });
  const match = items.find(item => item.path.endsWith("." + name));
  if (!match) throw Error("Operation unavailable: " + name);
  return tools[match.path];
};
const discover = await find("discoverPrimitives");
const read = await find("readPrimitive");
const cards = await discover({ kind: "skills", q: "visualizing-system-telemetry" });
if (!cards.ok) return cards.error;
const { revision, items } = cards.data;
const card = items.find(item => item.id === "visualizing-system-telemetry");
if (!card) throw Error("Telemetry skill missing");
const ref = await read({ kind: card.kind, id: card.id, revision, file: "references/work-unit-streams.md" });
return ref.ok ? [revision, ref.data.path, ref.data.sha256] : ref.error;
```

## Verify

```sh
node --test primitives/mcp/skill-gateway/gateway.test.mjs
```

Run from the repository root. The catalog check compares every returned file to the pinned Git archive and exercises the native exporter. The HTTP check requires a loopback listener and covers pack compatibility, authentication and read-only behavior.

## Stage and release

1. Select a reviewed commit containing all intended source files. Run `node scripts/stage-executor.mjs FULL_COMMIT NEW_DIRECTORY`. This creates `gateway/` with a complete snapshot, its revision, the server modules and the OpenAPI document. Untracked files stay local. Review additions before release because every file in the four trees is readable by authorized members.
2. On Hive run `hostguard` before deployment. Proceed on GO. Stage the new directory beside the running release. Use the existing private network, protected env file, runtime limits and release procedure below. Set `AGENT_CORE_REVISION` to the staged pin. Check authentication, both pack routes and both primitive routes from the private network before switching traffic.
3. With organization edit access, update the existing integration's spec from the staged `openapi.json`, keeping its base URL and connection. The installed OpenAPI plugin supports `tools.executor.openapi.updateSpec({ slug: "agent-core-skills", spec: { kind: "blob", value: specText } })`. Check the result and start a fresh MCP call. Run the member example above, compare its pin and hash to Git, verify all four kinds and a binary read, and repeat the pinned pack check. Install the updated cue after the new operations appear.
4. If a check fails, restore the previous release and its corresponding spec. Retain the prior release directory for rollback. After acceptance remove the superseded container and verify its absence.

### Native Executor apps

On an app-capable target, obtain the exact framework version with `executor apps framework` against that host. Supply it as the optional third argument to the staging script to generate `app/`. The app uses Executor's automatic skills loader. Skills keep their directory names. Commands and guides use `command-`, `tool-` and `mcp-` prefixes to avoid collisions. Only the exported frontmatter is normalized. Text references remain relative to the entry. For binary files each affected skill includes a `binary-assets.json` manifest pointing to the same gateway revision.

Deploy the private app to the intended organization using [Executor's app procedure](https://executor.sh/docs/build). Verify `skills({ app: "agent-core", name: "debugging" })`, a command, a guide and a reference through the connected client. The [native skill reader](https://executor.sh/docs/build/skills) requires UTF-8 and the app has a 16 MiB source limit. A server whose `skills` only lists built-in help and lacks app management needs the gateway path above.

### Hive runtime

Container `agent-core-gateway` runs on private Docker network `rivet-executor`, with no published host port. Executor integration `agent-core-skills`, org connection `packs`, stores the upstream gateway bearer. The release is mounted read-only. The separate protected env file is `~/agent-core-gateway.env`. Do not log this file or pass its contents on a command line.

Docker runs Node 24 with a read-only root, no Linux capabilities, bounded memory/PIDs, and no host port. The service requires `GATEWAY_TOKEN` for non-loopback binding. The base URL is `http://agent-core-gateway:8781` with an API-key template supplying `Authorization: Bearer <token>`.

## Made Well continuity proof (not a production migration)

`continuity-pilot.mjs` and `continuity.openapi.json` are a disposable acceptance harness for the pinned Made Well stdio build (`157144ddfe4f95070bafa2c60bfdc186fca63d4d`). The bridge only creates one fixed fictional brainstorm and reads it back by integer work handle. It must never be mounted against a real store. Deploy alongside a checkout with its locked dependencies, a separate writable `/state` volume and writable `/tmp` for SQLite; give it a dedicated bearer and Executor connection. Remove the integration, policy, container, isolated state and working directory after the run.

Observed: ephemeral Pi created item 1 through Executor and received revision `4dab5b9ea1398ed8a0ef208a6b21cfc46b7a3fb1931d639f99de48def13f5aba`. Ephemeral Codex received only handle 1 and recovered the same revision, the original intent, two live alternatives and the next question through Executor. No live Made Well data or transcript moved. The proof registration, container, state volume and directory were removed and checked absent. A permanent private-work connection would need explicit identity and workspace authorization, not this synthetic harness.

## Awareness and point-of-need pilot

`agent-cue.md` is the canonical cross-harness cue. `install-cue.mjs` places a marked, idempotent copy in the installed global instructions without replacing other policy; use the actual symlink paths so shared targets are updated once. Rivet's agent-guide reads the same canonical cue from the Hive Agent Core checkout. OpenCode's launcher reads the existing Executor member auth helper at launch (not persisted in the config); the OpenCode remote server config uses `{env:AGENT_CORE_EXECUTOR_AUTH}`. Claude's normal MCP permissions still apply. Do not grant broad unattended permissions merely to make a proof pass.

Made Well's canonical planning handoff can suggest the `stress` pack, in its existing framing field. It grants no authority and never injects skill instructions. `handoff-smoke.mjs` runs from the installed Made Well checkout against a disposable local store. It records a real planning handoff, checks no recommendation is shown at Landing, then compares fresh Pi sessions with and without just the cue. Routine control: arithmetic with no Executor calls. Run on macOS with `TMPDIR=/private/tmp` and the installed Node 24.22.1 (or later compatible version).

Quick comparison: on a lost-response/retry proposal, both agents independently caught duplicate POSTs and proposed the same idempotency check. Neither called Executor; routine arithmetic also did not. This validates the delivery seam and abstention, not an answer-quality improvement. Leave the recommendation confined to planning pending stronger evidence.

## Local replay

`node primitives/mcp/skill-gateway/replay.mjs` uses the operator's local archives and Qwen models, with requests fixed to loopback. It takes 12 short screened excerpts, three each from Pi, Codex, Claude Code, and OpenCode. It prints anonymous rows and aggregates only. Heuristic screening is not a guarantee of redaction; never point it at a remote model or shared logs. The sample is purposive, not representative. Separate blind Qwen 30B labels are not human ground truth.

Observed (2026-12-03): adjudicator labels 3 frame, 1 redesign, 2 stress, 6 none. Keyword baseline matched 7/12, missed 3 useful matches, and suggested 1 unnecessary pack. Qwen 4B matched 8/12, missed none, and suggested 3 unnecessary packs. Keep the pilot static and let the current agent choose; do not add a model dependency on this evidence.
