---
name: fix-issue
description: Fix one GitHub issue in this repo end to end. Reads the issue with gh, explores the code, presents a short plan, implements test-first when behavior changes, runs test, typecheck and lint, and commits per CLAUDE.md. Use when asked to fix, resolve, or work on an issue by number (e.g. "fix issue 4").
argument-hint: "<issue number>, e.g. 4"
---

# /fix-issue (v1)

Fix GitHub issue **#$ARGUMENTS**.

## Steps

1. **Read.** Run `gh issue view $ARGUMENTS`. Restate the problem and what "done" means in 2-3 bullets.
2. **Explore.** Read the files the issue names and the code around them. Don't edit anything yet.
3. **Plan.** Present a short plan: the files you will change, the tests you will add or update, and whether the fix changes behavior. Then continue.
4. **Implement.**
   - If behavior changes, work test-first using the red → green → refactor steps and commit formats in CLAUDE.md.
   - If it doesn't (docs, config, or tests for existing code), make the change directly.
5. **Check.** Run `npm test`, `npm run typecheck`, and `npm run lint`. All three must pass before you commit.
6. **Commit.** Use a Conventional Commits message per CLAUDE.md (`fix:`, `test:`, `docs:`, `chore:`, ...). End the last commit's body with `Closes #$ARGUMENTS`.
7. **Report.** Summarize what changed, list the commits, and give the check results.

## Constraints

- Follow CLAUDE.md conventions.
- Stage only the files you changed.
- Don't install packages. Don't push.
