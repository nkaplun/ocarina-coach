---
name: add-feature
description: Build one PRD acceptance criterion (e.g. "F3 AC4") end to end with Explore, a written Plan, strict red-green-refactor TDD, and one commit per step on a feature branch. Use when asked to add, build, or implement a feature or AC from docs/PRD.md.
argument-hint: "<feature> <AC>, e.g. F3 AC4"
---

# /add-feature (v2)

Build exactly one acceptance criterion (AC) from `docs/PRD.md`: **$ARGUMENTS**

Previous version: `history/SKILL.v1.md`. What changed and why: `docs/hw5/skill-iteration.md`.

## 0. Preflight (stop if any check fails)

1. Parse the argument as `F<n> AC<m>`. If it is missing or names more than one AC, stop and ask for exactly one.
2. Find that AC in `docs/PRD.md` and quote it word for word. If it does not exist, stop.
3. Run `git status --short`. If there are uncommitted changes (other than untracked files under `docs/hw5/logs/`), stop and list them. Do not stash, restore, or commit someone else's work.
4. Run `git switch main`, then `git switch -c feature/f<n>-ac<m>`. If the branch already exists, stop and say so.

## 1. Explore (read only)

- Read the code the AC touches. Use `git ls-files src` to find it, then Read only the relevant files.
- Look for existing types, constants, and helpers to reuse (for example `AudioSample` in `src/lib/practice/`, constants in `src/lib/pitch/constants.ts`).

## 2. Plan (written before any edit)

Write `docs/plans/f<n>-ac<m>.md` with these headings, then commit it as `docs(plan): F<n> AC<m> <summary>`:

- **AC** (quoted)
- **Files** to create or change, one line each
- **Tests**: each `it(...)` name you will write, including edge cases
- **Decisions**: any number or behavior the AC does not pin down (thresholds, units, rounding, what "held" means). For each, give the value you chose and why. Do not ask mid-run; record it here and in the final report.

Do not create or edit any `src/` file until this commit exists.

## 3. Red

- Write the tests from the plan in a colocated `*.test.ts(x)` file. Put the AC in the `describe` name (`describe("F3 AC4 ...")`).
- You may add a stub that only throws `"not implemented"` so typecheck and lint pass.
- Run the new test file and show the failure. It must fail on behavior, not on a missing import.
- Commit: `test(F<n>): AC<m> <summary> [red]`

## 4. Green

- Write the minimum code to pass.
- Run `npm test`, `npm run typecheck`, `npm run lint`. All must pass (lint warnings inside `coverage/` are pre-existing; ignore them).
- Commit: `feat(F<n>): AC<m> <summary> [green]`

## 5. Refactor

- Clean up without changing behavior: names, duplicated logic, constants that belong in `src/lib/pitch/constants.ts`. Re-run the three checks.
- Commit: `refactor(F<n>): <summary>`
- If there is nothing worth changing, make no commit and say why in one line in the report.

## 6. Report

End with exactly these sections:

1. **What it does**, in plain words, 2-4 bullets.
2. **Decisions to confirm**: the values from the plan's Decisions list.
3. **Commits**: a table of hash and message.
4. **Checks**: test count, typecheck, lint.
5. **Not done / next**: what still has to be wired up (for example "no UI uses this yet").

## Constraints

- **Format only the files you changed**: `npx prettier --write <file> ...`. Never run `npm run format`; it rewrites the whole repo, including docs.
- Only `git add` the specific files from the plan. Never `git add -A` or `git add .`.
- Follow CLAUDE.md: layers (`src/lib` pure logic, no React there), tuning constants in one module, no `any`, `@/` imports, unit names like `durationMs`.
- Time-based rules use injected timestamps, not real waits or `setTimeout` in logic.
- Don't install packages. Don't push. Don't open a PR.
