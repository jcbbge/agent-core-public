# agent-core

**One source, one distribution.** Agent Core owns the shared methods and tools. Executor is the way agents discover and retrieve them. The [M5 client](executor/README.md) lives in this checkout. A harness keeps its native features, operator policy and one connection to Executor. It does not need a second skill tree, custom agent templates or a copy of the client.

- `primitives/skills/`, `primitives/commands/`, `primitives/tools/` and `primitives/mcp/` are the sources for the [Executor catalog and release procedure](primitives/mcp/skill-gateway/README.md). The gateway reads a pinned Git snapshot. The native app export packages skill instructions and text references for Executor hosts with app support.
- `primitives/tools/agent-core-sync/scripts/agent-core-sync`: removes only agent-core-owned generated harness entrypoints and its old process-rule, shortcut and skill links on each host; it preserves unowned settings and hooks.

For the M5/hive installation, `~/.config/agent-policy/WORKFLOW.md` is the operator guide. Rex **Work: Open Work…** and `rivet-unit status KEY --evidence` read the WorkUnit: separate DONE, LANDED and LIVE. Archived task lists, panes and reports are not work authority. The installed AGENTS.md/CLAUDE.md and Rivet work orders are managed by the local operator policy, not by these skills.

The curated Agent Core catalog can also be reached through Executor (`agent-core-skills` / `packs`). Discover by situation and load the relevant skill at the returned revision; nothing is activated globally by opening a session. A skill or a connected tool is never execution authority.

## Publish a primitive and serve it through Executor

**Agent Core is the distribution. Executor serves it.** The working checkout, GitHub `main`, and the snapshot served by Executor can be at different Git revisions. Saving a file changes the checkout; pushing a commit changes GitHub. Neither changes what Executor serves. The gateway serves one explicit revision (`AGENT_CORE_REVISION`) until a release switches it. Agents can read the served revision from `discoverPrimitives`; don’t infer it from GitHub or a local file.

1. **Save it in Agent Core.** Add or update the primitive under `primitives/`, run the checks that cover the change, and commit the reviewed files. Use a separate clean worktree if the regular checkout contains unrelated work. Review the outgoing history for public release, fetch, and push to GitHub as a fast-forward.
2. **Release that revision.** Stage the exact full commit with `node scripts/stage-executor.mjs FULL_COMMIT NEW_DIRECTORY`. Staging reads committed files, not local edits. With release approval, follow [Stage and release](primitives/mcp/skill-gateway/README.md#stage-and-release) to switch the existing gateway to the staged revision. Keep the prior release for rollback. A new primitive does not require an Executor upgrade.
3. **Verify from Executor.** Use the ordinary `agent-core-skills` connection. Find the new primitive with `discoverPrimitives`, then call `readPrimitive` with the returned kind, ID, and revision. Compare that revision and the returned file hash to the released Git commit. A successful push alone is not proof that agents can read it.

The [M5 client’s local catalog](executor/docs/ADOPTION.md#catalog-maintenance) is a separate index for local lookup; it does not feed the gateway. Refresh it for the same reviewed revision when the live pin changes. If its check fails in a dirty checkout, verify from a clean checkout of the intended revision before changing the gateway. Don’t commit or discard unrelated work to make a catalog check pass.
