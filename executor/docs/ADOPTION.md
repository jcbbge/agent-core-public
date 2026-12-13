# What to keep and what to evaluate

Decision record · 12 December 2026 · M5 Studio

Run `const releases` for a new comparison. Only the requested sources are read. A timestamped baseline stays separate when a current source is unavailable. Check the actual service before changing a pin. This record authorizes no rollout.

## Rex and Rivet first

**Current scope.** Studio checks one M5 Rex socket, even when a process inherits a different target. If it cannot read the socket it reports unknown. The two-server reading below predates the M5-only direction. Source details are in the [agent reference](TOUCHPOINTS.md) and the [connection diagram](../Field-Guide.html#bridge).

| Owner | Observed at installation                                                                                             | Decision                                                                                                                                                                            |
| ----- | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rex   | Both active servers answered API 24, version `0.1.0-preview.25`. The Mac app matched its preview feed at build 2338. | Treat app, CLI and active servers separately. Focus, host routing and recovering the right occurrence matter more than a matching version number.                                   |
| Rivet | Engine `/metadata` returned 3.1.3. The M5 RivetKit and Effect adapter installs and Hive lockfile were 3.1.3.         | Keep current evidence separate from published versions. An exception report older than 22 minutes is outside the reader’s freshness window. A service pause requires owner context. |

Rex’s [preview feed](https://dl.superlogical.com/public/rex-app/preview-arm64/appcast.xml) supplied the Mac build. The authenticated [Rex Community MCP](https://www.superlogical.com/rex/docs/beta/community-mcp) listed server `1.0.2-preview.3` and Mac `1.0.1-preview.2` at review. The CLI reads the public app feed. The signed-in host can refresh server notes using `list_changelog` and `read_changelog`. The Mac release describes preserving the current session on New Window. Check this behavior on a candidate before relying on it.

The [Rivet upstream release](https://github.com/rivet-dev/rivet/releases/tag/v3.1.3) and npm package channels are comparable to their respective installs. Use `const oracle rivet --json` for individual source gaps. Check a specific occurrence before making a delivery claim. The relevant host definitions are [exception-state.ts](../../../rivet-node/src/exception-state.ts) and [done-status.ts](../../../rivet-node/src/work-unit/done-status.ts).

## Executor and Agent Core

Hive was running `executor-pilot` at 16:43 UTC. The Docker image label was `1.6.10` with revision `3890d6f5e5efd1530f0dba0fe23ada95a39caf86` and image digest `sha256:b9e001775d3eb7d662d347c8f7054333c78c1a4fd97cb5a86dc1d1d1406093b9`. The MCP server’s self-reported implementation version was `1.0.0`. Only the image inspection identified the deployed package. The release command leaves the current image unknown if no fresh Docker evidence exists.

The [npm distribution tags](https://registry.npmjs.org/-/package/executor/dist-tags) yielded `1.6.11` on latest and `2.0.0-beta.89` on beta. Those names describe published channels. Existing [Rivet integration assumptions](../../../rivet-node/docs/executor-rivet-token-design.md) depend on the pinned self-hosted architecture. Compare the exact candidate against member isolation, catalog reads, revision refusal, the scoped Rivet connection, credential renewal and restoring the existing image in a separate environment. No production credentials or customer traffic belong in that proof.

**Retain Agent Core as the vocabulary and pinned source.** [Beta .89 release notes](https://github.com/UsefulSoftwareCo/executor/releases/tag/executor%402.0.0-beta.89) specify Explore limits of 64 skills in a listing and 64 files for one skill. At Agent Core `47fb58a` the gateway indexes 95 skills. `claude-drawing` has 270 files, 185 text. `canvas-design` has 83 files, 29 text. A straight import of every file into one listing would exceed those limits. These are Explore limits. The existing gateway served the large guide over multiple pages.

If Explore becomes useful, group by situation. Keep companion assets, licensing and stable revision references intact. Reconcile every required file with the source and show how consumers get it before retiring any delivery path. Do not split a method in a way that loses its references.

### Catalog maintenance

The local index carries metadata and SHA-256 hashes. Discovery uses the gateway's source indexer and verifies all 685 working files against the Git tree when rebuilding. Runtime text is requested only for a selected method. Use `const guide KIND/ID --file EXACT_PATH` for a text reference named by that guide. Binary assets stay with their source. The MCP transport uses the existing M5 member helper in memory at the fixed loopback route. No prompt text is sent for discovery.

When the connected revision changes, compare `const oracle executor --json` against the reviewed Agent Core commit. In this repository run `node bin/catalog.ts --write FULL_COMMIT` only for that exact reviewed local checkout, then `node bin/catalog.ts --check`. Review both generated indexes, check the affected recipes and compare a primary text, a multi-page text and a supporting file through the gateway. Retain the prior pair until the new pin is verified.

## When MCP Events is worthwhile

The [MCP extension inventory](https://modelcontextprotocol.io/extensions/overview) lists Events as a beta extension. [Executor’s Events documentation](https://executor.sh/docs/mcp/events) places webhook delivery in beta.79 using the 2026-07-28 draft. This Studio member session negotiated 2025-11-25. Its pinned client supports that route for the existing tools. It cannot establish event delivery. No event receiver, webhook, subscription or recurring task was created.

| Responsibility               | Required proof before adoption                                                                                               |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Protocol and Executor        | The specific server and client support the same revision. The connection can see exactly the approved event and renew it.    |
| Application and source owner | The payload identifies the business record, revision and visibility. A fresh authorized read determines the current state.   |
| Rivet                        | Redelivery has one effect, an older revision cannot supersede a newer decision, and a missed notification can be reconciled. |
| Rex and the concierge        | A consequential issue reaches its owner once. A quiet or stale source is visible as uncertainty.                             |

A useful Studio case is a changed delivery receipt. A useful future Infinity case is an approved guest-count revision. In both, a notification suggests a re-read. It cannot authorize an action, replace the business record or transfer access between organizations.
