---
name: fix-issue
description: Fix one GitHub issue in this repo end to end. Reads the issue with gh, reproduces it, presents a plan and waits for approval, implements test-first when behavior changes, runs the issue's own "Done when" check plus test, typecheck and lint, and commits per CLAUDE.md. Use when asked to fix, resolve, or work on an issue by number (e.g. "fix issue 4").
argument-hint: "<issue number>, e.g. 4"
---

# /fix-issue (v2)

Fix GitHub issue **#$ARGUMENTS**.

Previous version: `history/SKILL.v1.md`. What changed and why: `docs/hw5/kishan/skill-iteration.md`.

## Steps

1. **Read.** Run `gh issue view $ARGUMENTS`. Restate the problem in 2-3 bullets and quote the issue's "Done when" items word for word. If it has none, write the check you will use and say it is yours, not the issue's.
2. **Check the branch.** Run `git status --short` and `git log --oneline main..HEAD`. If the current branch already has commits unrelated to this issue, list them and propose a new branch `fix/$ARGUMENTS-<slug>` from `main` (slug: 2-4 lowercase words from the issue title, e.g. `fix/4-eslint-ignore-coverage`). Don't switch yet; the plan asks for approval.
3. **Explore.** Read the files the issue names and the code around them. Don't edit anything.
4. **Reproduce.** Before any edit, run the issue's "Steps to reproduce" (or its "Done when" check) and show the output that proves the problem. For a UI problem, reproduce it in the browser as in step 7 and save a `-before` screenshot. If it doesn't reproduce, stop and report what you saw.
5. **Plan, then stop.** Present:
   - the files you will change, and the tests you will add or update
   - whether the fix changes behavior (test-first) or not (direct change)
   - the checks you will run: the "Done when" items, then test, typecheck, lint
   - the branch: the current one, or the `fix/<n>-<slug>` branch from step 2
   - whether the change affects the UI, which means the Playwright check in step 7

   **Then stop and wait for my approval.** Don't edit, switch branches, or commit until I approve. If I ask for changes, revise the plan and wait again.

6. **Implement.** If I approved a new branch, run `git switch main` and `git switch -c fix/<n>-<slug>` first.
   - If behavior changes, work test-first using the red → green → refactor steps and commit formats in CLAUDE.md.
   - If it doesn't (docs, config, or tests for existing code), make the change directly.
7. **Check.** All of these must pass before the final commit:
   1. **The issue's "Done when" check.** Re-run the command from step 4 and show the before and after output. This is what proves the issue is fixed; test, typecheck and lint can pass while the bug is still there.
   2. `npm test`, `npm run typecheck`, `npm run lint`.
   3. **Format only the files you changed:** `npx prettier --write <file> ...`. Never run `npm run format`: it rewrites the whole repo, docs included. For this skill, this replaces CLAUDE.md's "run `npm run format`" rule.
   4. **UI changes only** (anything that changes what renders: `src/components/`, `src/app/`, `globals.css`). Use the Playwright MCP:
      - Start `npm run dev` in the background, unless `http://localhost:3000` is already up.
      - Open the affected route. Confirm the fix in `browser_snapshot` (the accessibility tree), not only by looking.
      - Take screenshots with `filename: "docs/hw5/kishan/screenshots/issue-<n>-<what>.png"` (resolved from the repo root). Include the `-before` shot from step 4 and at least one `-after` shot.
      - Playwright also writes `page-*.yml` snapshot files to `docs/hw5/screenshots/` on every page load. Don't stage them. Delete the untracked ones this run created.
8. **Commit.** Use a Conventional Commits message per CLAUDE.md (`fix:`, `test:`, `docs:`, `chore:`, ...).
   - In the last fix commit, put `Closes #<n>` on its own line as the last line of the body, before any trailers such as `Co-Authored-By`:

     ```
     chore(lint): ignore generated coverage/ in eslint config

     <why, 1-3 lines>

     Closes #4

     Co-Authored-By: ...
     ```

   - If there are screenshots, commit them after the fix as `docs(hw5): screenshots for #<n>`.

9. **Report.** Summarize what changed, the branch, the commits, the "Done when" output before and after, the test/typecheck/lint results, and any screenshot paths.

## Constraints

- Follow CLAUDE.md conventions, except where this skill overrides formatting (step 7.3).
- Stage only the files you changed.
- Don't install packages. Don't push.
