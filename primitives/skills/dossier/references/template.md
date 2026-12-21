# Dossier output template

Use these sections in this order. Keep the section headings, so sibling dossiers read alike. Omit a section only by writing "Not applicable: <reason>".

````markdown
# <Title: the outcome in plain words>

Delivery dossier. Research only. Written <date> against <repo> at `<short hash>`. Citations are
`path:line symbol` at that revision; recheck them before you edit.

**Making:** <what gets built, in plain words>

**Not making:**

- <each exclusion, with why>

**Done when:**

1. <observable result, where and how it is seen>

**Waits on:** <dependencies by key or id; "nothing" only if true>

## 1. The ask (verbatim)

> <the requester's words, exactly>

Source: <who, date, where>.

<Every other note or mock detail, verbatim, each with its source. Mock reference: link and repo path.>

## 2. Prior records

Searches run:

- `<command>`: <n hits | no hits>

| Path | Id | Status | What it decided, when | Reasoning then | What this work proposes now |
| --- | --- | --- | --- | --- | --- |

Records are history, not authority: none of them blocks this work.

## 3. Grounding in the current code

Revision: `<hash>`. Label anything not seen Assumed or Unverified.

### 3.1 Entry points and UI
### 3.2 API
### 3.3 Data: schema, migrations, sync
### 3.4 Read path
### 3.5 Write path
### 3.6 Permissions and tiers
### 3.7 Jobs, email and integrations
### 3.8 Other readers of what changes
### 3.9 Tests that own each touched file, and files near size limits

## 4. Dependencies and official documentation

| Dependency | Installed (where) | Docs URL and version | Source read | Supports | Does not support | Effect on this work |
| --- | --- | --- | --- | --- | --- | --- |

External services: what the code already uses (`path:line`) against what the official API offers.

## 5. Data mapping

| Output field | Where shown | Source | Formula | Computed in | Notes or MISSING |
| --- | --- | --- | --- | --- | --- |

One record versus many records. Worked example with numbers.

## 6. Design fidelity (when there is a mock or UI)

| Mock element and style | Token or component | Citation | Difference |
| --- | --- | --- | --- |

New components, each with the reason nothing existing fits.

## 7. Dependencies

Each one gates a single later step. None gates Phase A.

### DEP-<key> or <existing id>: <title>

**Making:** ...
**Not making:** ...
**Done when:** ...
**Waits on:** ...
**Gates:** <the step whose placeholder it replaces>
**Owned by:** <existing card or id, as history, or "no owner yet">
**Found in:** <section and finding>

## 8. Unknowns

Resolve these before final deployment, not before building.

| # | Unknown | Why it matters | Who can resolve it | Gates | Recommended default (unsettled) |
| --- | --- | --- | --- | --- | --- |

Groups:

1. Needed before final deployment: ...
2. Needs clarity from the client: ...
3. Can wait: ...

## 9. Steps

### Phase A: the interface (unblocked)

The full view matched to the mock: layout, navigation, filters, tables, drill-downs, and the loading,
empty, error and populated states. Build it on today's data, with labelled placeholders where data is
unknown; mock sample rows are allowed behind a development flag. The requester reviews the layout here.

1. ...

### Phase B onward: real data, one dependency at a time

Each step: files (full paths), its tests, the dependency or unknown it waits on, the placeholder it
replaces, and whether it can run in parallel. Tests come before the code they test.

1. ...

## 10. Tests

Only the tests that own touched files, plus the new ones. Never a whole suite.

## 11. Verification and QA

Agent checks, each with the expected result.

Browser QA for the requester (at most three):

1. ...

## 12. Open questions

| # | Question | Why it matters | Default if no answer |
| --- | --- | --- | --- |

## 13. Needs resolution across dossiers

| Topic | This dossier proposes | Sibling dossier proposes | Reasoning for each |
| --- | --- | --- | --- |

The consolidation review decides these and applies the decision everywhere.

## 14. Self-check

<The checklist from SKILL.md, each box ticked with a pointer to the evidence, or an explanation.>
````

Tips:

- A card's four lines (Making, Not making, Done when, Waits on) appear at the top and again in each dependency. Keep each to the facts.
- Tables for mappings and lists of facts; prose for reasoning.
- Put long quoted source text in section 1 or in an appendix, not in the report back.
- The building agent reads dependencies and unknowns before the steps, but only the steps they gate wait on them. Phase A starts at once.
