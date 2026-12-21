# Dossier checklists

Read the section for the checklist you are about to start. Each ends with the evidence the dossier must contain.

Contents: 1 Scope intake · 2 Prior records · 3 Code grounding · 4 Dependencies and documentation · 5 Data mapping · 6 Design fidelity · 7 Discrepancies · 8 Plan · 9 Verification and QA · 10 Open questions

## 1. Scope intake

Work from the requester's words, not your reading of them.

- [ ] Write the ask in the requester's own words as block quotes, each with its source (who, date, where it came from: call notes, message, spec, mock, canvas note).
- [ ] Preserve every note, spec and mock detail verbatim. If a source is a file, copy from the file. If it is a mock, record its path or URL and list its parts: screens, columns, labels, filters, chips, cards, empty and toast copy, behaviour in its script, and the sample figures that reveal formulas.
- [ ] List every note or mock detail that the notes do not state but the mock shows.
- [ ] Say who uses the result, which roles, and how technical they are.
- [ ] Write **Making**, **Not making**, **Done when** (observable results) and **Waits on**, in that card shape. Do not widen the ask. Where a boundary is your inference, mark it Assumed.
- [ ] Note single-record versus many-record needs (one event, a set of events).

Evidence: the quoted ask, an inventory of every source detail, the card.

## 2. Prior records

Do this before mapping a single field. Full discovery steps are in prior-records.md (and arc-adapter.md for Arc).

- [ ] Run every search in prior-records.md with terms for the subject: its names, synonyms, the old names, the table and route names, the customer-facing words.
- [ ] Read each hit far enough to know what it decided, what it still owes, and its status (proposed, accepted, in progress, shipped, reverted, retired).
- [ ] Check history for work already landed or reverted.
- [ ] For each record, write the reasoning it rested on and what this work proposes now: follow, adjust or pivot. Records are history, not authority; none is a blocker.
- [ ] An owed piece this work needs built becomes a dependency task (checklist 7). A record that only disagrees is a proposal for the requester.

Evidence: the commands run, and a table:

| Path | Id | Status | What it decided, when | Reasoning then | What this work proposes now |
| --- | --- | --- | --- | --- | --- |

## 3. Code grounding

Read the current tree. Cite `path:line symbol` for each claim. Record the revision.

Cover, in this order:

- [ ] **Entry points:** routes (frontend and API), pages, components, shared layout, navigation, redirects.
- [ ] **API:** handlers, validators and request/response schemas, error handling, the contract file if the repo has one (OpenAPI, GraphQL schema, types).
- [ ] **Data:** schema, migrations (numbers in use, the latest), constraints, indexes, seed and fixture data, enums and their consumers.
- [ ] **Read path:** how data reaches the screen (query, sync, cache, live query), and which columns are exposed.
- [ ] **Write path:** how a change leaves the screen and lands in the database, validation, transactions, optimistic behaviour, rollback and error reporting.
- [ ] **Permissions and tiers:** where roles are defined and enforced, in the UI and in the API. Cite both.
- [ ] **Jobs, email and integrations:** schedulers, queues, webhooks, email templates and senders, outbound clients.
- [ ] **Other readers of what you will change:** find every consumer of each type, column, enum or function the work would touch (`git grep -n -w`). A table of reader, where, what it assumes, and whether it changes is the right shape.
- [ ] **Tests:** the test files that own each file you expect to touch (use the repository's own ownership map if it has one), plus which tests are missing.
- [ ] **Size and hygiene limits:** files near the line ceiling the repo enforces, and rules that refuse a change (comment rules, lint, gates). Name the file and its current line count.
- [ ] **What already exists:** components, helpers and patterns you can reuse. Name them before proposing anything new.
- [ ] **What the code does not do:** state each behaviour the ask assumes but the code lacks. These are discrepancies.

Evidence: citations in the text and tables; the revision; `scripts/check-citations.mjs` run clean.

## 4. Dependencies and official documentation

List everything the work touches that you did not write: libraries, packages, frameworks, runtime and database versions, other apps in the repo, and external services.

For each:

- [ ] **Installed version.** Read it from the lockfile or manifest and cite `path:line`. If the lockfile and manifest disagree, record both and say which one runs.
- [ ] **Official documentation** for that version. Read the pages for the features the work uses. Cite the URL, the version it covers and the date read. Use the version-specific docs, not "latest", when the site offers them.
- [ ] **Official source** where behaviour matters (defaults, edge cases, limits, error cases, undocumented options). Read it in `node_modules` or the vendor directory at the installed version, or in the upstream repository at that tag. Cite the file and line.
- [ ] **Supported and unsupported.** State what this version does and does not do for the work. A feature added in a newer release is a discrepancy: either an upgrade dependency task or a workaround.
- [ ] **Deprecations, breaking changes and known issues** between the installed version and the one the docs describe. Read the changelog or release notes.
- [ ] **External services and APIs** (CRM, accounting, payments, email, storage, maps): list what the code already calls (endpoints, objects, properties, scopes, webhooks, rate limits) with `path:line`, then what the official API offers for the work. Mark each needed capability as already used, available but unused, or absent. Check the plan or tier the account has when the docs say a feature depends on it, and mark it Unverified if you cannot see the account.
- [ ] **Web research** when the repository does not answer. Prefer official sources. Record the URL and date. Never rely on memory for version-specific behaviour. If the web is unavailable, mark Unverified and say what the requester or a later agent must confirm.
- [ ] Do not call any external API that writes or reads customer data to learn this. Read the documentation and the code instead.

Evidence, one row per dependency:

| Dependency | Installed (where) | Docs URL and version | Source read | Supports | Does not support | Effect on this work |
| --- | --- | --- | --- | --- | --- | --- |

## 5. Data mapping

Map every output the work produces, field by field.

- [ ] List every output field: each column, label, total, chip, document line and export column. Take them from the ask and the mock, not from the code.
- [ ] For each: **source** (system, table, column, or external object and property), the exact **formula** (including rounding, units, currency, null and zero handling, time zone, ordering, tie-breaks), and where it is **computed** (database, server, client).
- [ ] Use the word **MISSING** for any input that does not exist, and say what must be added: table or column, sync and read exposure, write path, contract schema, migration, backfill. Follow the repo's own checklist for data changes (arc-adapter.md has Arc's).
- [ ] Flag a field that has two meanings, two sources that disagree, or a name that differs between the mock and the data.
- [ ] Show one worked example with real or sample numbers that matches the mock, so the formula can be checked.
- [ ] **Single versus many:** what one record shows, what a set shows (filters, totals, grouping, drill-down), and where each is computed. Say which aggregates are heavy enough to need a server computation.
- [ ] Reads and writes: which path each field takes, and the permission tier that may see or change it.

Evidence:

| Output field | Where shown | Source | Formula | Computed in | Notes or MISSING |
| --- | --- | --- | --- | --- | --- |

## 6. Design fidelity

Only when there is a mock, a screenshot, or a UI change.

- [ ] Read the design system, the view or layout standard, and the shared components the repository names. Record their paths.
- [ ] Map every mock style to a token or component: each colour, font size and weight, radius, spacing, border, shadow, control, chip, tag, table style, empty state and toast. Cite the token definition or component with `path:line`.
- [ ] Name every difference between the mock and the system: the closest equivalent, and what will look different. Do not invent tokens.
- [ ] Reuse before new: list the existing component for each part, and only then list any genuinely new component with the reason none fits.
- [ ] Record the shared frame the view lives in, the layout of its content on the grid, and the states to verify in the browser (empty, loading, error, long text, narrow width, each theme).
- [ ] Record the copy: labels, empty states and messages, in the words the users use.

Evidence:

| Mock element and style | Token or component | Citation | Difference |
| --- | --- | --- | --- |

## 7. Discrepancies become dependency tasks

Collect every discrepancy as you go; do not wait until the end. Then turn each into a task.

- [ ] Sweep your findings from checklists 2 to 6: MISSING inputs, conflicts with a decision, half-built features, missing integrations, version limits, fields with two meanings, docs that disagree with code, mock behaviour the system cannot do.
- [ ] For each gap that needs something built or changed, write the card in the dossier's **Dependencies** section: Making, Not making, Done when, Waits on, and **Gates** (the one later step whose placeholder it replaces; never Phase A). Unknowns that only need an answer go in the Unknowns table instead.
- [ ] Point to the existing card or id that owns the work. If one exists, link it instead of describing it again. Mint no new id.
- [ ] Give shared dependencies a stable key (`DEP-<name>`), and check sibling dossiers so the key and its wording match exactly.
- [ ] Order the tasks by their Waits on. Say which can run in parallel.
- [ ] Check the reverse: every MISSING in checklist 5 has a task or an unknown, and every unsupported version feature has a task. Every conflicting prior record appears in Prior records with a proposal.
- [ ] Where a sibling dossier proposes a different shape for the same thing, list it under **Needs resolution across dossiers** with both proposals. Do not settle it; the consolidation review decides.

Evidence: the Dependencies section, and a one-line cross-reference from each source finding to its task.

## 7b. Unknowns

- [ ] List everything not established by the system of record or already in the app: what, why it matters, who can resolve it, the step it gates, and a recommended default marked unsettled.
- [ ] Group them: needed before final deployment; needs clarity from the client; can wait.
- [ ] Never resolve one by assumption.

## 8. Plan, UI first

- [ ] **Phase A** comes first and is unblocked: the full interface matched to the mock (view, layout, navigation, filters, tables, drill-downs, and every state). Build it on today's data, with labelled placeholders where data is unknown; mock sample rows are allowed behind a development flag. It waits on nothing but shared frame work.
- [ ] **Phase B onward:** one step per dependency or unknown, each replacing one named placeholder.
- [ ] Steps are small enough to commit on their own and ordered by dependency. Each step has one clear result.
- [ ] Each step names the files it changes (full paths), the tests that go with it, and the dependencies it waits on.
- [ ] Tests come before implementation. Say which tests are new and which existing ones own the touched files.
- [ ] Run only the tests that own touched files. Never plan a whole-suite or repo-wide gate.
- [ ] Mark which steps can run in parallel and which must be serial.
- [ ] Note files near their size limit and put the extraction before the step that would push them over.
- [ ] Follow the repository's own plan format if it has one (arc-adapter.md has Arc's) so the dossier can be turned into the plan with little rewriting.
- [ ] Put a mock or review step first when a human must approve the design before code.

## 9. Verification and QA

- [ ] The checks an agent runs: unit and integration tests that own the touched files, type checking and lint on changed files, and browser and API checks with the expected result for each.
- [ ] For a data change, the checks that prove the real path works end to end (write, persist, sync back, reload), not just isolated tests.
- [ ] At most three human QA items, each one action with one expected result, naming the page and the data to use. Pick the items that need judgment or taste; an agent does the rest.
- [ ] State how the work will be shown to the requester (which server or preview) and what must survive until they review.

## 10. Open questions

- [ ] Ask only what is genuinely the requester's call: product intent, priority, taste, an authorization, or a conflict between their words and a decision they own.
- [ ] Do not ask what the repository, the docs or a record can answer.
- [ ] Give each question a recommended default and say what happens if it is not answered. Work must not block on a question that has a default.

| # | Question | Why it matters | Default if no answer |
| --- | --- | --- | --- |
