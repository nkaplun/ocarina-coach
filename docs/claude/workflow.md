# Team workflow (imported by CLAUDE.md)

## Issues and branches

- Every task starts as a GitHub issue with testable acceptance criteria and a `sprint-1` or `sprint-2` label.
- One branch per issue: `feat/<issue#>-short-name` or `fix/<issue#>-short-name`, from `main` (or from the PR it depends on, stated in the PR).
- Use `/fix-issue <n>` to work an issue and `/add-feature F<n> AC<m>` to build one PRD acceptance criterion.
- Parallel features go in separate git worktrees (`git worktree add ../ocarina-coach-<n> -b <branch>`), so two sessions never share a folder.

## Pull requests

- The PR description links the issue (`Closes #n`), shows before/after evidence, and ends with an AI disclosure line:
  `AI disclosure: ~X% AI-generated | Tool: Claude Code (model) | Human review: <what was checked>`
- **Writer/reviewer:** the author's Claude session writes the PR; the other partner reviews it in a fresh Claude session and posts the review as a PR comment with **C.L.E.A.R.** headings: Context, Logic, Evidence, Architecture, Risk. The human reviewer reads it, adds their own notes, and approves.
- Merge with a merge commit, never squash, so `[red]` → `[green]` commits stay in `main`'s history.
- **Stacked PRs:** after the bottom PR merges, change the next PR's base to `main` before merging it. GitHub does not do this while the old base branch exists. (Sprint 2 lesson: #33 and #34 merged into their base branches, and PR #43 had to land them on `main`.)
- A page that reads the session must render per request (`export const instant = false`). The CI Build job catches a missing one (#39).
- CI must pass (ESLint, Prettier, Typecheck, Vitest, npm audit, Build, E2E). AI review is advisory, not required. Vercel posts a preview link on every PR.
- Commits go through the Gitleaks pre-commit hook (`git config core.hooksPath .githooks`, see README).

## Session logs

- Export each feature's Claude session to `docs/p3/logs/<issue>-<name>.md`.
- Before committing a log, search it for emails, other account names and home-folder paths, **including inside any redaction script** (Sprint 1 lesson: two logs leaked names that way, and fixing it needed a history rewrite).

## Database migrations

- Never edit an applied migration; add a new, additive one. Who runs `prisma migrate deploy` and against which database is in `docs/p3/deploy.md`.

## Memory

- Claude Code's auto-memory keeps cross-session project context for each developer (deadlines, merge order, setup gotchas such as the push credential and `--legacy-peer-deps` before #21). It is personal and not committed; what it held during P3 is summarized in `docs/p3/evidence/auto-memory.md`.
- Anything the whole team needs goes in this file or `CLAUDE.md`, not only in memory.
