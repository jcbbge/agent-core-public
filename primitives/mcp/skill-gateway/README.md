# Agent Core skill gateway pilot

**Outcome:** A fresh agent discovers a useful pack by situation, loads only the relevant pinned instructions, and abstains when a pack is not needed. Executor is the shared entry point; Agent Core remains the source of the skill instructions. This is not native skill activation.

## Interfaces

- `GET /packs` returns compact cards (three thinking packs and the `vps` role pack) and one full Git revision. The agent chooses a card or no pack; there is no mandatory classifier or inference call.
- `GET /packs/{packId}?revision=<pin>&skill=<optional-id>` returns one curated member, or the ordered pack if `skill` is omitted. Every body includes its source path, revision and SHA-256. Wrong pins and out-of-scope IDs fail. No arbitrary paths, file listing, scripts, or external fetch.
- The pilot serves `SKILL.md` only. Supporting references and assets are not exposed; do not claim a fully provisioned native skill if a selected specialist requires them.

## Verify

```sh
node --test primitives/mcp/skill-gateway/gateway.test.mjs
```

The check reads actual Git content through the HTTP gateway, verifies exact body and provenance, and exercises authentication, cross-pack reads, stale revisions and read-only behavior. The fixture is re-listed after cleanup.

## Hive operation

The initial instance is container `agent-core-gateway` on private Docker network `rivet-executor`, with no published host port. Executor integration `agent-core-skills`, org connection `packs`, stores the upstream gateway bearer. The production skill snapshot for this pilot is selected from Agent Core commit `f39d57e2ecae5689f63b9473c9e449d47f2ad2fa`; no mutable branch is used at request time. The read-only bind mount is `~/agent-core-gateway` on Hive, and its separate protected env file is `~/agent-core-gateway.env`. Do not log this file or pass its contents on a command line.

To rebuild, stage `gateway.mjs` and `openapi.json` into a scoped release directory, create `snapshot/` from `git archive <full-commit>`, and write the same full commit to `snapshot/REVISION`. Set `AGENT_CORE_REVISION` to that pin at start. Docker runs Node 24 with a read-only root, no Linux capabilities, bounded memory/PIDs, and no host port. The service requires `GATEWAY_TOKEN` for non-loopback binding. Register `openapi.json` with base URL `http://agent-core-gateway:8781` and an API-key template supplying `Authorization: Bearer <token>`. Preserve the existing Executor instance and any unrelated integration. After changing a release, verify catalog and one pinned load through Executor, then remove the previous container. To retire the pilot, remove its Executor org connection and integration, container, sole release directory and secret file; verify each absence.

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
