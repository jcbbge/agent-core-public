# Prior records: finding what the repository already knows

Run this before mapping any input. The aim is to find decisions, owed work and earlier attempts that bear on the ask. A dossier that skips this reports "surprises" the repository had already recorded.

**Records are history, not authority.** They show what was planned and the reasoning at the time. None of them decides this work: the requester can pivot, rebuild or change course. Search exhaustively, record the reasoning, then say what this work proposes. Never treat a record as a blocker.

## Search terms

Build a list first, and search each term in every place below:

- the feature's names, the requester's words, and their synonyms and older names;
- the table, column, route, component and function names you can already see;
- ids that look like tracker ids in this repo (find the pattern first: `git grep -nE "[A-Z]{2,6}-[0-9]+" -- docs | head`);
- the customer-facing vocabulary and the internal one.

## Places to search (any repository)

1. **Tracker and record ids.** Find the id convention, then `git grep -nE "<ID-PATTERN>"` across docs and source. An id in a code comment or a commit message is a record too.
2. **Decisions.** ADRs, decision logs, `docs/decisions`, `docs/adr`, `DECISIONS.md`, design notes. A decision may be superseded; read to the end of its chain.
3. **Roadmap and backlog.** Cards, issue exports, `docs/backlog`, `ROADMAP`, `TODO`. Note which drawer or status each card is in.
4. **Specs and earlier dossiers.** `docs/specs`, `docs/dossiers`, `docs/briefs`, product specs, API contracts, plans.
5. **Retired work.** Graveyard, archive, `deprecated`, `legacy`, `old` directories. Retired work shows what was tried and why it stopped.
6. **History.** 
   - `git log --oneline --grep=<term>` for each term;
   - `git log --oneline -S<symbol> -- <path>` for when a symbol appeared or vanished;
   - `git log --oneline --diff-filter=D -- <path>` for deleted files;
   - `git log --oneline --grep=revert -i` combined with your terms for reverted work;
   - `git log --stat -5 -- <path>` for the recent story of each file you will touch.
7. **Branches and open work.** `git branch -a --list "*<term>*"`, and any worktree, task list or execution record the repo keeps. Say who owns active work so you do not duplicate it.
8. **In-code markers.** `TODO`, `FIXME`, feature flags, `not implemented`, stubs and empty views that show half-built work.
9. **Instruction files.** `AGENTS.md`, `CLAUDE.md`, contribution and operating rules. They may forbid a design or mandate a process.

## Reading a hit

For each relevant record, capture:

- **Path** and **id**.
- **Status:** proposed, accepted, in progress, shipped, reverted, superseded, retired, or owed. Verify status against the code and history; a card's own status can be stale.
- **What it decided and when** (quote the line that matters), and **what it still owes**.
- **Reasoning then:** the evidence or constraint the decision rested on.
- **What this work proposes now:** follow it, adjust it, or pivot from it, and why.

## Output

1. The commands you ran, so a later agent can rerun them.
2. The **Prior records** table:

| Path | Id | Status | What it decided, when | Reasoning then | What this work proposes now |
| --- | --- | --- | --- | --- | --- |

3. A dependency task (checklist 7) only where this work needs something built or changed. A record that merely disagrees is a proposal for the requester, not a task.

If a search returns nothing, record "searched <command>, no hits". Absence you searched for is a finding; absence you did not search for is a gap.
