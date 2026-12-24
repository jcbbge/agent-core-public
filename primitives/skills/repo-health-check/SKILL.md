---
name: repo-health-check
description: Run a read-only health scan of a repository — dead code, unused and undeclared dependencies, unresolved imports, import cycles, duplicated blocks, function complexity — optionally with a property-based UI pass, then turn the findings into an actionable report and a phased build plan. Use when asked for a repo health check, codebase audit, hygiene scan, dead-code or dependency report, cycle/duplication/complexity analysis, or a phased cleanup plan. Changes no repository file and adds no dependency.
---

# Repo health check

A health check answers "what is quietly wrong with this codebase" and hands back work someone can start. It reads the repository and writes nothing into it.

## Guarantees

- **Read-only on the repository.** No file in the repo is created, edited or deleted; no dependency is added to any manifest; no analyzer config is written into it.
- **Throwaway compute.** Prefer an ephemeral VM. Everything created is deleted and the deletion is verified.
- **Measured, not asserted.** Every number comes from a tool run in this pass. Mark anything unverified as UNKNOWN rather than filling it in.

## Workflow

1. **Fix the target.** Repository path, exact commit SHA, and whether a live UI origin exists. The report cites the SHA.
2. **Pick the runner.** Ephemeral VM first — see [references/runner-ephemeral-vm.md](references/runner-ephemeral-vm.md). Run locally only when the operator says so.
3. **Static pass.** JS/TS: `scripts/scan-js-ts.sh <repo-dir> <report-dir> [complexity-threshold]`. The report directory must be outside the repo; the script refuses otherwise. For other stacks substitute equivalents:

   | Question | JS/TS | Python | Go | Rust |
   |---|---|---|---|---|
   | dead code, unused deps | knip | vulture, pip-audit | staticcheck, go mod tidy | cargo udeps, clippy |
   | undeclared deps | knip `unlisted` | deptry | go mod tidy | cargo deny |
   | import cycles | madge | pydeps | — | — |
   | duplication | jscpd | jscpd | dupl | jscpd |
   | complexity | ESLint `complexity` | radon | gocyclo | clippy cognitive_complexity |

4. **UI pass (optional).** Only against an authorized live origin — see [references/ui-bombadil.md](references/ui-bombadil.md).
5. **Pull the artifacts** out of the VM, parse them, and apply the interpretation rules below.
6. **Write the report and plan** in the shape of [references/report-and-plan.md](references/report-and-plan.md).
7. **Clean up.** Delete every sandbox, verify none remain, remove temp files, and report the cost.

## Interpretation rules

- **Unused files are not a finding until entry points are known.** A dependency-graph tool run without configuration flags route files, scripts, plugins and dynamic imports as unused. Report the count, then state it is unverified. Call a file dead only when its directory is a graveyard or the operator confirms it.
- **Unused dependencies are high confidence with one check.** Static resolution cannot see dynamic `require`, SDK side effects or config-driven use. Name the ones worth verifying before recommending removal.
- **Undeclared dependencies are a real defect.** They resolve only because a sibling hoists them; a layout change breaks the build.
- **Unresolved imports are a real defect.** A module importing a path that does not exist cannot run.
- **Duplicate exports inside one module are a rename that left both names.** Cheap, high confidence.
- **Duplication inside tests is normal.** Report the total, then separate the few large cross-feature clones worth extracting from test boilerplate.
- **Complexity needs a stated threshold.** Say which threshold was used and that it is syntactic, not type-aware.
- **A UI fuzzer mutates state.** It clicks, types and submits. Never point it at production on inference alone.

## Never

- Never point a UI fuzzer at a production origin without explicit authorization.
- Never add the analyzer, its config or its output to the repository under test.
- Never report a count the tool did not produce in this pass.
- Never substitute a fake environment to make a UI run happen; a misconfigured app produces noise, not findings.
