---
name: add-feature
description: Build one PRD acceptance criterion (e.g. "F3 AC2") end to end with Explore, Plan, strict red-green-refactor TDD, and commits. Use when asked to add, build, or implement a feature or AC from docs/PRD.md.
argument-hint: "<feature> <AC>, e.g. F3 AC2"
---

# /add-feature (v1)

Build exactly one acceptance criterion (AC) from `docs/PRD.md`: $ARGUMENTS

## Steps

1. **Explore.** Read the AC in `docs/PRD.md` and the code it touches (`src/lib`, `src/components`, `src/app`). Don't write code yet.
2. **Plan.** Say in a few bullets which files you will create or change and what the test will check.
3. **Branch.** Create `feature/<feature>-<ac>` (lowercase, e.g. `feature/f3-ac2`).
4. **Red.** Write a failing test named after the AC (`describe("F3 AC2 ...")`). Run it and show that it fails. Commit as `test(F3): AC2 <summary> [red]`.
5. **Green.** Write the minimum code to pass. Run `npm test`, `npm run typecheck`, `npm run lint`. Commit as `feat(F3): AC2 <summary> [green]`.
6. **Refactor.** If useful, clean up without changing behavior, keep checks green, commit as `refactor(F3): <summary>`.
7. **Report.** Summarize what you built and list the commits.

## Constraints

- One AC per run. If the argument names more than one, do the first and stop.
- Follow CLAUDE.md (layers, constants in one module, no `any`, `@/` imports).
- Don't install packages.
- Don't push.
