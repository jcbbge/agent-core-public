# Report and plan contract

The deliverable is two documents: what is wrong, and the order to fix it in.

## Report

Header, always: repository, commit SHA, date, runner and machine type, wall time, cost, and which tools ran. State the scan is read-only and that the repository was not modified.

Then findings in three bands:

1. **Fix now — high confidence.** Defects that break something or will break on a layout change: unresolved imports, undeclared dependencies, duplicate exports in one module, unused dependencies. Name the file, the symbol and the line.
2. **Needs judgment.** Cycles, duplication, complexity, unused exports and types. Give the count, the concentration, and the named worst cases. Say what would make the number trustworthy.
3. **Ignore or unverified.** Counts that cannot be trusted yet, with the reason. A number you cannot stand behind belongs here, not in band 1.

Then a **not run / blocked** section for anything skipped, with the evidence and who owns the unblock.

Then **caveats**: what static analysis cannot see, which thresholds were chosen and why.

## Phased build plan

- Phases are sequential. A phase may not depend on a later one.
- Each phase has ordered steps. Steps inside a phase are sequential too.
- Every step names the files or symbols it touches, the change, and the check that proves it landed.
- A phase ends in a verifiable state: it builds, its tests run, or a command demonstrates the result.
- Keep a phase small enough to land on its own. If a phase cannot be landed independently, split it.
- Anything that touches data, migrations, production or an external system is its own phase with an explicit gate, never a step inside a cleanup phase.
- The last phase is verification: re-run the scan and compare against the baseline numbers in the report.

## Ordering heuristic

1. Things that are broken now (a test that cannot run, an import that does not resolve).
2. Things that will break on an ordinary change (undeclared dependencies, duplicate names).
3. Cheap deletions with high confidence (unused dependencies, duplicate exports).
4. Structural work with a real payoff (a large cross-feature clone, a cycle cluster).
5. Everything that needs a decision or a config before it means anything.
