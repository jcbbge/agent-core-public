# Arc adapter

Use this when the application repository is Arc (any checkout of it). It supplies Arc's exact locations and rules for the generic steps in SKILL.md. Read Arc's own `AGENTS.md` first; it governs. Where this file and `AGENTS.md` differ, `AGENTS.md` wins; say so in the dossier.

Contents: Standing rulings · Read first · Prior records locations · Code grounding in Arc · Data changes · UI work · Plan format · Plan and delivery rules to carry into Steps · Do not touch

## Standing rulings

The operator's standing rulings for Arc dossiers live in the Arc repository, at `docs/developer/dossier-rulings.md`. They include:
- the system of record for each kind of data;
- which output the Build is the source of truth for;
- how account numbers are mapped;
- what counts as an unknown.

Read that file before anything else, and quote the rulings that apply in the dossier. Where it is missing, say so and ask the requester for the rulings.

## Read first

- `AGENTS.md` (operating agreement, data flow, Database Change Provision Checklist, Required Ground for Arc UI, culinary ownership).
- `docs/platform/data/DATA-FLOW.md` (the one read path and one write path).
- `DESIGN.md`, `docs/developer/base-view-families.md` and `.claude/skills/arc-ui/SKILL.md` for any UI.
- `docs/plans/README.md` (the plan format the building agent must later write).
- `.claude/skills/arc-rails/SKILL.md` before anything on catalog items, rails or tickets.
- `docs/developer/MERGE-PROTOCOL.md` for test selection and landing.

Read Arc's current tree on `main` (or the revision you were given). Record the short hash. If you were given a separate checkout for reading, read only that checkout.

## Prior records locations

Run `git grep -nE "STG-[0-9]+"` across `docs/` and `.graveyard/`, then search your subject terms in each of these:

| Where | What it holds |
| --- | --- |
| `docs/backlog/stock/`, `docs/backlog/bench/`, `docs/backlog/finished/` | The roadmap. One card per piece of work: Making / Not making / Done when / Waits on. `stock` is owed, `bench` is in hand, `finished` is proofed. Dossier folders live under a bench card, for example `docs/backlog/bench/full-service-build/dossiers/` and `docs/backlog/bench/accounting-reports/dossiers/`. |
| `docs/backlog/DECISIONS.md` | One-line index of decisions. The record is in `docs/decisions/`. |
| `docs/decisions/*.md` | Decision records (about 75). Read the dated ones for your subject. Note any superseded chain. |
| `docs/dossiers/*.md` | Earlier numbered dossiers: pricing and payment, staff financials and PDFs, portal and messaging, schedule rules, vendor deposits and gateways. |
| `docs/specs/` | Specs and migrations plans. |
| `docs/platform/SPEC-stg*.md`, `docs/portal/SPEC-*.md` | Specs named for their STG ids and for the portal and payments. |
| `docs/plans/` | Plans of units already in flight or merged. |
| `docs/briefs/`, `docs/builder/`, `docs/catalog/`, `docs/admin/` | Briefs and area documentation. |
| `.graveyard/` | Retired work, dated by filename. Read it to learn what was tried and stopped; do not revive it. |
| `docs/backlog/PRODUCT.md` | Pointer to the canonical product surfaces. |

Also use `git log --oneline --grep=<subject>` for landed and reverted work, and look for in-flight work on any branch or task (`scripts/task.sh ls` lists tasks on the machine; read it, do not change any).

Use the existing STG id, card or decision date as the id of record. Never create a `STAGING.md`, never mint a new `STG-*` id. Reconcile with existing cards and in-flight work rather than restating them.

Culinary subjects: Arc is the sole source of truth for recipes, ingredients, procedures, costs, tags and kitchen fulfillment. The former food-production integration (Galley) is permanently decommissioned. Do not query it, plan around it, or treat mirrored records as a fallback. If the code still depends on it, that dependency is a defect: list it as a dependency task.

## Code grounding in Arc

Where to look first:

| Concern | Place |
| --- | --- |
| Web routes and shell | `apps/web/src/App.tsx`, `apps/web/src/components/shell/routeView.tsx`, `apps/web/src/routes/` |
| Components | `apps/web/src/components/`, `packages/ui/` (`@arc/ui` exports) |
| API | `apps/api/src/routes/`, `apps/api/src/lib/`, `apps/api/openapi.json` |
| Schema | `packages/db/src/schema/*.ts` |
| Contracts | `packages/db/src/zod/*.ts` |
| Migrations | `apps/api/drizzle/NNNN_*.sql` (check the latest number and `ci/check-migration-numbers.mjs`) |
| Electric boundary | `apps/api/src/lib/electric-shape-columns.ts` (`ELECTRIC_SHAPE_COLUMNS`, `SERVER_ONLY_COLUMNS`) |
| Sync and PGlite | `packages/sync/src/` (`ddl-*.ts`, `shapes-*.ts`, `schema-fingerprint.ts`), `apps/web/src/lib/local/` (`shapes.ts`, `channels.ts`, `db.ts`, optimistic writers) |
| Pricing and rails | `packages/pricing/`, `packages/db/src/catalog-rails.ts` |
| Roles and tiers | search for the role constants (for example `SUPER_ROLES`) in the web routes and the API middleware; cite both sides. Tier order: developer = super_admin > admin > staff > client. |
| Email and jobs | find the existing email and cron machinery by search and cite it; do not assume one. |
| Tests | `ci/test-owners.json` assigns tests to files; `node ci/select-work.mjs --base <ref>` shows what a change would select. Read, do not run the whole suite. |
| Size limit | 500 lines for `.ts` and `.tsx` (`ci/check-file-sizes.mjs`, `ci/file-size-limit`). Report files at or near it. |
| Integrations | HubSpot code and property names already in use (the `hubspot` skill is the reference); QuickBooks and payment-processor code if any. Cite what exists; mark the rest MISSING. |

Arc-specific traps to report as findings when you meet them: UI that reads from the server instead of the local view; a side table, stacked view, client version counter or component-local overlay of a server answer (all refused by `bun ci/check-data-flow.mjs`); a raw stored value shown where a label belongs; added code comments (refused by the gate).

## Data changes: the Database Change Provision Checklist

Any new or altered table, column or synced local query must account for every stop on both paths. For each stop, the dossier says what changes, in which file, with a citation to where it is today:

1. Neon forward migration `apps/api/drizzle/NNNN_*.sql`: unique prefix, safe backfill, tested in PGlite and on the task's lane.
2. Drizzle schema `packages/db/src/schema/*.ts`: exact match with the migration.
3. Zod contracts `packages/db/src/zod/*.ts`: request, response and row schemas.
4. Electric boundary `apps/api/src/lib/electric-shape-columns.ts`: browser-readable columns in `ELECTRIC_SHAPE_COLUMNS`, server-only in `SERVER_ONLY_COLUMNS`, no stale columns.
5. Sync shape and PGlite DDL `packages/sync/src/ddl-*.ts`, `shapes-*.ts`, `index.ts`: `CREATE TABLE IF NOT EXISTS`, idempotent `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`, the synced / local / view triple for optimistic tables, registered in `apps/web/src/lib/local/shapes.test.ts`.
6. Browser worker and IndexedDB isolation `packages/sync/src/schema-fingerprint.ts`, `apps/web/src/lib/local/channels.ts`, `db.ts`: the store key and ready channel embed `LOCAL_SCHEMA_FINGERPRINT`.
7. OpenAPI `apps/api/openapi.json`: regenerate with `bun --filter @arc/api emit:openapi` when routes or shape columns change.
8. Write path: optimistic local mutation (if optimistic) and the transactional, validated API write to Neon.
9. Verification: `bun ci/verify-sync-columns.mjs` and `bun ci/check-db-change-checklist.mjs --base origin/main`, both inside `bash ci/rumen.sh implementation`.

If the work needs no data change, say so and state the evidence ("no column in the output is missing; section 5 shows every source").

## Reads and writes

State the read and write path of the work against `AGENTS.md`:

- **Reads:** Neon, then Electric shape (only the columns in `ELECTRIC_SHAPE_COLUMNS`), then PGlite `<table>_synced`, then the `<table>` view that combines `<table>_local` with synced rows, then `createLiveQuery`, then Solid UI. The UI never reads the server. A heavy aggregate may use a server-computed endpoint only if the dossier names the reason.
- **Writes:** UI, then `optimisticMutate` writing the full next row into `<table>_local` with a fresh `write_id`, then the API call carrying that `write_id`, then the server validating and writing Neon in one transaction and stamping the same `write_id`, then Electric syncing it back and the reconcile trigger deleting the local row. A refusal rolls back only the local row and reports to the status bar.
- The screen must update like a native app: no flash of the previous value, no dimmed or disabled control while saving, no raw stored value where a label belongs.

## UI work

Before designing or changing UI, the dossier records (this is Arc's required Ground):

- the affected routes and subroutes;
- an existing component to reuse;
- the view header and panel assignments;
- how the content fits the shared grid;
- the browser states that will verify it.

Controls in a view header, toolbar or form are 44px; compact 32px only inside a table or token list; the create action reads `+ New <noun>`. Import common controls from `@arc/ui`; for families it does not expose, read `node_modules/@ui-sdk/solid/docs/llms.txt`. Tokens live in `apps/web/src/styles/tokens.css`; the live design system is at `/developer/design-system`. The Catalog and Culinary spreadsheet views keep their existing layouts. Users are non-technical staff: plain copy, discreet controls, amounts always shown.

## Plan format the building agent will write

`docs/plans/README.md` defines it. The dossier's Grounding, Steps and file lists should make that plan easy to write. The plan has exactly these sections: `## Work order`, `## Grounding` (six subsections: Design system and tokens, API surface, Frontend, Backend, Data layer, Data flow; each holds a code citation or `Not touched: <reason of at least three words>`), `## Changes` (every file, `- path` or `- path (new)`), `## Call sites` (per changed exported symbol, with N citations, or `None: <reason>`), `## Steps` (numbered, each one paragraph of at most 600 characters, each naming a file from Changes). A citation is `path:LINE` or `` `path:LINE symbol` `` with the symbol within three lines.

Where it helps the building agent, give the dossier's Steps in a form close to that: one paragraph, files named by full path, small enough to commit alone.

## Plan and delivery rules to carry into Steps

- Work happens in a task: `scripts/task.sh start <type>/<slug>` (types in `ci/branch-types`). Never in the primary checkout.
- Plan first at `docs/plans/<unit-key>.md`, checked by `node ci/check-plan.mjs`, `ci/check-plan-scope.mjs`, `ci/check-plan-history.mjs`.
- Tests come first, in their own commits. Where the work runs as a work unit, a separate test unit writes the tests with the trailer `Unit-Role: test` and the implementer never edits tests.
- One small commit per step. No added code comments. Nothing under `ci/` is changed by a unit.
- Tests: only the ones that own touched files (`ci/test-owners.json`, `node ci/test-changed.mjs`) plus new ones. Never the whole suite, a whole package or `scripts/ci.sh` unless the operator asks. The gate is `bash ci/rumen.sh implementation`.
- A rebase onto `origin/main` before every push, then rerun the gate; a red required check is a hard stop.
- Review URLs must survive agent-session completion and be reachable from the operator's machine before handoff.
- Every step that adds a file near 500 lines puts an extraction first.

## Do not touch

The dossier is research only. Do not start a task, create a lane, deploy, run migrations, query Neon, call HubSpot, QuickBooks or a payment processor, restart a service, or edit `docs/backlog` cards, unless the requester assigned exactly that. Write only the assigned dossier files.
