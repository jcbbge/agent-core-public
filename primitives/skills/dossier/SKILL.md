---
name: dossier
description: "Produce an exhaustive, citation-grounded delivery dossier before any implementation: scope in the requester's own words, prior records first, code grounding, official docs for every dependency, field-by-field data mapping, design fidelity, discrepancies turned into dependency tasks, a committable plan, QA and open questions. Use when asked for a dossier, a delivery brief, a grounded plan, or a 'full gamut' study of a feature, report or integration that a coding agent will build later. Research only; changes no code."
---

# Dossier

A dossier is the study that comes before the build. A coding agent will be handed it cold, so it must stand alone: the ask, the history, the code as it is today, the documentation of everything the work touches, every gap, and a plan small enough to commit step by step.

**The point of a dossier is to find discrepancies before anyone builds.** A missing table, a decision that conflicts with the ask, a half-built feature, an integration that does not exist, a field that means two things: each of these is a finding. Report them as the findings they are, never as a surprise during the build.

**Findings never hold up the interface.** The view, its layout and every state are built first, against the data that exists today, with labelled placeholders where data is unknown. Each dependency or unknown then becomes a later step that replaces one placeholder. It gates that step only.

Be thorough and exhaustive. Cover the full gamut below. Where a checklist item does not apply, write "Not applicable: <reason>". Never skip silently.

## Rules

- **Research only.** Do not change code, tests, configuration or data. Do not commit or push unless the requester says so. Write only the dossier file(s) you were assigned. Other agents may be writing sibling dossiers in parallel; leave their files alone.
- **No external writes.** No posting, no tickets, no emails, no API calls that change anything. Reads of public documentation are fine. Do not query a production database or call a customer-data API unless the requester explicitly authorizes the read.
- **No secrets.** Never print, copy or store a credential, token, key or private customer data in the dossier or the report.
- **Evidence or it did not happen.** Every claim carries its evidence (see "Evidence conventions"). Label what you saw as **Observed**, what you inferred as **Assumed**, and what you could not check as **Unverified**. Never fill a gap with memory or a guess, especially for version-specific library behaviour.
- **Quote, do not paraphrase,** the requester's notes, specs and mock copy.
- **Prior records are history, not authority.** ADRs, decisions, tracker records and cards show what was planned before and the reasoning behind it. Find them all and record that reasoning. None of them binds this work. The requester can pivot, rebuild or change course. Where a record conflicts with the ask, write the record's reasoning and what this work proposes. Never treat a record as a blocker.
- **Never resolve an unknown by assumption.** List it, say who can resolve it, and give a recommended default marked unsettled.
- **Never invent identifiers.** Reuse the ids, card names and task keys the repository already has. Mint no new ticket, record or STG-style id.
- **Plain wording.** Write for the person who must decide and the agent who must build. Short sentences. Tables for mappings.

## The work, in order

Do the checklists in this order. Each names the evidence the dossier must hold. [references/checklists.md](references/checklists.md) has the full detail for each; read the matching section before you start it.

1. **Scope intake.** The ask in the requester's own words, with every note, spec and mock preserved verbatim, and what is and is not in scope.
   *Evidence:* block quotes with their source (who, when, where); an in/out list; every note or mock detail accounted for.

2. **Prior records, before any mapping (mandatory).** Search the app repository for everything already recorded on the subject: ids, decisions, roadmap cards, specs, earlier dossiers, plans, history, reverted and retired work. Generic discovery is in [references/prior-records.md](references/prior-records.md). If the repository is Arc, also use [references/arc-adapter.md](references/arc-adapter.md) for its exact locations.
   *Evidence:* the search commands you ran and a **Prior records** table (path, id, status, what it decided and when, the reasoning then, what this work proposes now). If a search finds nothing, say which searches found nothing. Records inform; they do not bind.

3. **Code grounding.** Cite every claim from the current tree as `path:line symbol`: routes, components, API, schema, migrations, read path, write path, permissions, jobs and email, and the tests that own each file you expect to touch, plus files near a size limit.
   *Evidence:* citations that resolve (run [scripts/check-citations.mjs](scripts/check-citations.mjs)); the revision you read.

4. **Dependencies and official documentation.** For every library, package, framework, app and external service the work touches, record the installed version, read the official documentation and, where behaviour matters, the official source at that version. Cite URLs and versions. Say what the version does and does not support. For external APIs, compare what the code already uses with what the official API offers.
   *Evidence:* a table per dependency (name, installed version and where you read it, docs URL and version, source consulted, supported, unsupported, effect on this work).

5. **Data mapping.** For every output field: its source (system, table, column or property) or **MISSING**, and the exact formula. Cover single-record and many-record views.
   *Evidence:* an inputs-to-outputs table with no blank cells; every MISSING marked for step 7.

6. **Design fidelity (only when there is a mock or UI).** Map every mock style to the design system's tokens and components, name every difference, and reuse before building new.
   *Evidence:* a fidelity table with citations to the token or component for each style.

7. **Discrepancies become dependency tasks.** Every gap that needs something built or changed becomes a card-shaped task in a **Dependencies** section. Each task names the one later step it gates. A prior record that merely disagrees is a proposal for the requester, not a task.
   *Evidence:* one task per discrepancy in the shape **Making / Not making / Done when / Waits on / Gates**. Each points at the existing card or id that already owns the work. Shared tasks go under a stable key (see below). Phase A never appears under Gates.

8. **Unknowns.** Everything that is neither established by the system of record nor already in the app. List it, never assume it.
   *Evidence:* an **Unknowns** table with what is unknown, why it matters, who can resolve it (the requester, or the client's team), the step it gates, and a recommended default marked unsettled. Sort it into three groups:
   1. needed before final deployment;
   2. needs clarity from the client;
   3. can wait.

9. **Plan, UI first.**
   - **Phase A** is the full interface matched to the mock in the design system: view, layout, navigation, filters, tables, drill-downs, and the loading, empty, error and populated states. Build it against today's data, with labelled placeholders where data is unknown. Mock sample rows are allowed behind a development flag. The requester can then review the layout at once.
   - **Phase B onward:** one step per dependency or unknown, each replacing one placeholder.

   Steps are small and committable, tests come before implementation, and parallel steps are marked. Tests are limited to those that own the files touched; never a whole suite.
   *Evidence:* a numbered list where each step names its files, its tests and what it waits on. Phase A waits on nothing but shared frame work.

10. **Verification and QA.** The browser and API checks an agent can run, and at most three human QA items.
    *Evidence:* each check with the expected observable result.

11. **Open questions.** Only what is genuinely the requester's call, each with a recommended default.
    *Evidence:* a table: question, why it matters, default taken if unanswered. If the answer can be found in the repository, it is not a question.

12. **Needs resolution across dossiers.** When this dossier and a sibling propose different shapes for the same thing (a table, schema, key, source of truth, helper, definition or formula), do not settle it. Write it once here, naming both proposals and the reasoning for each. The consolidation review decides (see below).

13. **Self-check.** Tick every box in the list below before you hand off.

## Dependencies, in detail

A discrepancy is any gap or conflict between the ask and its notes on one side, and the code, the data, an official document or a prior record on the other.

- Write one task per discrepancy, in the card shape:
  - **Making:** what gets built or decided.
  - **Not making:** what stays out.
  - **Done when:** an observable result.
  - **Waits on:** the other dependencies or decisions it needs.
  - **Gates:** the one later step whose placeholder it replaces. Never Phase A.
- Order the tasks so each one's "Waits on" comes earlier. A task holds up only the step it gates. The interface is never held up.
- If a prior record or roadmap card already owns the work, link it and write "owned by <existing id>", as history. Do not duplicate it and do not mint a new id.
- When the same dependency affects other dossiers in the same program (brand, venue order, contact roles, payments, an integration field), give it a stable key such as `DEP-brand` and use exactly that name and wording in every dossier, so the tasks can be merged into one. Check sibling dossiers for the key before you invent one. Where a foundation dossier exists, it owns the shared keys and cards.
- A conflict between the requester's words and a recorded decision is history to report: "Record X decided Y because Z; this work proposes W because V." Ask the requester only if it truly needs their judgment.

## Consolidation review (required when dossiers come in a set)

Sibling dossiers written in parallel will disagree. A final review makes them one plan. The requester wants decisions, not competing proposals.

1. Read every dossier in the set in full.
2. Pull out every discrepancy, duplicated dependency and conflicting definition. That includes each dossier's "Needs resolution across dossiers" list and anything else you find.
3. Decide each one: the best, most scalable choice, meaning one shape, one source of truth, one name, one formula. Prefer:
   - the app's single read and write path;
   - its system of record;
   - one shared engine over copies;
   - existing machinery over new;
   - the choice that keeps the interface unblocked.

   Write the reasoning in two or three plain sentences.
4. Apply each decision to every affected dossier, so none still carries a competing variant. Shared dependency cards live once, in the foundation dossier, and the others reference them by key.
5. Roll up the unknowns across the set into the three groups.
6. Write `consolidation.md` beside the dossiers: decisions (discrepancy, decision, reasoning, dossiers changed), the canonical dependency list, the rolled-up unknowns, the build order (shared frame, then every view's Phase A in parallel, then the dependency waves), and the questions for the requester or client.
7. Present the decisions. Raise with the requester only what needs their judgment or the client's clarity.

## Evidence conventions

- **Code:** `path:line symbol`, path from the repository root, read from the current tree. Record the revision (`git rev-parse --short HEAD`) at the top of the dossier. Re-read the file at the line before you cite it. Never cite from memory or from another dossier.
- **Documents and records:** the path and the heading or id.
- **Documentation:** the URL, the version it documents, and the date you read it. Prefer the official site and the official repository; say when you fell back to a secondary source.
- **Library behaviour:** the installed version from the lockfile or manifest (`path:line`), then the docs or source for that version, not for "latest".
- **Verbatim notes:** a block quote, the source named directly under it. Copy the text from the source file; do not retype from memory.
- **Gaps:** the word **MISSING** in the table cell, and a matching dependency task.

## Output

Write the dossier with the section order in [references/template.md](references/template.md). Use the location the requester gave you. If none was given, write one Markdown file and say where; never overwrite another agent's file. Keep long tables and quoted source text inside the dossier; the report back stays short.

## Self-check (tick every box before handing off)

- [ ] Every citation resolves in the current tree: `node <skill>/scripts/check-citations.mjs <dossier> --root <repo>` reports no problems (it checks file, line range and the symbol near the line; if you cannot run it, open each citation by hand).
- [ ] Every verbatim note and mock quote matches its source character for character.
- [ ] The Prior records table exists, lists the searches run, and gives each record's reasoning and what this work proposes. No record is treated as a blocker.
- [ ] Every dependency, library, service and API the work touches has a version and a documentation citation.
- [ ] Every output field has a source or is MISSING, and every MISSING has a dependency task or an unknown.
- [ ] Every discrepancy is in Dependencies, in card shape with its Gates line, with shared keys named identically across sibling dossiers.
- [ ] The Unknowns table exists, in three groups, and no unknown was resolved by assumption.
- [ ] Phase A delivers the full reviewable interface without waiting on any dependency or unknown.
- [ ] Disagreements with sibling dossiers are listed under "Needs resolution across dossiers", not settled alone.
- [ ] No new ids were minted.
- [ ] Steps are small, in dependency order, tests first, and each names its dependencies and its owning tests only.
- [ ] At most three human QA items. Every open question has a default.
- [ ] No code, test or config changed. No commits unless told. No external writes. No secrets in the dossier or the report.
- [ ] Observed, Assumed and Unverified are labelled where they differ.

## Report back

Reply with:

1. A five-line summary:
   - what the work is;
   - what Phase A interface can be built now;
   - the most important findings;
   - how many dependencies, and how many unknowns in each of the three groups;
   - what needs the requester.
2. The absolute path of every file you wrote.
3. The dependency list: each task's key or id, a one-line description, what it waits on and the step it gates.
4. Anything you could not verify, and why.

Present gaps as the findings they are. Finding them is the dossier's purpose.

Do not paste the dossier into the report.
