# Constellation · Studio

Keep the operator in the current conversation. Use the local `const` command, or `~/.local/bin/const` if the host omits that path. Never start a second agent or reopen an application simply to look something up.

**M5 Rex only.** Studio checks use the Mac’s local socket. Keep Rex operations on M5 even if terminal variables suggest a different host. Do not open a remote session, inspect VPS Rex or send text to an existing pane. A Rivet status read needs no Rex session. For separately authorized Studio work that needs a new Rivet root, use `--no-rex` to prevent default attachment on Hive. Existing CORD dispatch can request a Hive Rex session. Keep that route outside M5-only work.

## Resume and verify

For an explicit start or end, select `const pack session-start` or `const pack session-end`. Reuse the current surface. Preserve existing work, ownership and the saved reference.

For “where were we?” run `const resume`. With an explicit key use `const work KEY`. If given a namespace and occurrence, pass both with `--namespace` and `--occurrence`. Use `const remember KEY` only when asked to carry that specific work across sessions. It changes the saved reference.

Read a fresh WorkUnit card before claiming DONE, LANDED or LIVE. Each is a separate fact. Preserve UNKNOWN and N/A. If a key has been reused, do not switch occurrences. When runtime evidence is partial, identify the affected service and the decision that remains. The work record owns state. Rex provides a view. Neither a terminal nor a release message proves deployment.

## Match effort to the job

Made Well’s phases are Brainstorm → Discovery → Delivery → Landing. Effort varies within each. Brainstorm gives raw material shape. An idea, sketch or open question can be the whole result. Stop there for an exploratory request, even at Deep. Keep it out of routes that create to-dos or dispatch work. Do not turn it into a task list or run tests.

Start with the outcome, what failure would cost and how the result will be judged. If the native answer is sufficient, give it. When a proven method could change the result, name the decision in a few words and try `const find "what becomes possible"` or an equivalent phrase. Search stays local. Never send a prompt, project path or history to the catalog. If the wording misses, `const find skills` lists families. Search one family by its exact name. Compare the boundary with the request and choose one method or none.

When a situation already fits, take the prepared pack directly, for example `const pack adjacent`. A pack offers a starting point. Skip unrelated members. Use `const guide skills/ID` for a selected method through the existing Executor connection. Check the host advice, source and revision. A method gives no authority to run a tool, write memory or dispatch work.

- Light can end with one observation. Match the question to a [verified tool route](WORKSHOP.md#tool-routes). Keep project files on the authorized host.
- Focused adds only what resolves a remaining uncertainty. If a constraint changed, separate immediate possibilities from conditional ones. Add a second method only if it answers a different question.
- Deep brings the reasoning the current phase needs. For authorized delivery, the orchestrator owns routing and dispatch through Made Well on Rivet. Keep the brief, selected tools and evidence with the work so the operator can switch priorities without relaying them. Pack selection alone starts nothing.
- When disciplines differ, apply a local override. For example, `const pack invoice --effort focused --discipline backend=deep --discipline ux=light`.

## The existing Executor connection

Use `discoverPrimitives({q})` for a short job, skill, pack or action. A pack ID such as `mw-lenses focused` returns one inert `preview`. For browsing, `packs`, `made well` and `operations` return paged results. Carry the exact revision and next offset. Skills use `readPrimitive` with the returned kind, ID and revision. The four quick picks remain available with `discoverPacks({})`. Keep private prompts, paths and source material out of member search.

See the [complete index](WORKSHOP.md) for roles, effort, boundaries and coverage.

## Stewardship

Use `const oracle rex`, `const oracle rivet` or `const oracle executor` for one bounded observation. For a release question, compare `const releases DOMAIN` with a dated installation reading. For a broader review, use `const pack oracle --effort focused --discipline rivet=deep` to select the depth of each domain. A stale or unavailable source is unknown. Never infer a deployed version from a release feed. Upgrades, changes in access, external actions and repairs remain separate decisions.

Use `const plan` to read the program, `const map --refresh` to regenerate the local visual with the installation record and `--json` for precise references. Give the operator the shortest useful answer with a source, outstanding uncertainty and the next owner. Never infer Infinity readiness from a studio result.
