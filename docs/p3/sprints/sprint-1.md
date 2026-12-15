# Sprint 1 (Thu Dec 11 to Sat Dec 13, noon)

Owner of this doc: Nicholas. Retro added at the end of the sprint (Sat morning).

## Sprint goal

**A deployed app where a signed-in learner can practice a note and have the result saved, with CI checking every PR.**

At the end of Sprint 1 these should be true:
- The production URL on Vercel loads, and every PR gets a preview URL.
- A user can sign in and pick a role (learner or teacher).
- The F3 live practice page works on the deployed site (mic, detected note, meter, hit after 0.5 s).
- A hit is saved to Postgres for the signed-in learner.
- CI runs lint, Prettier check, typecheck, unit tests, and `npm audit` on every PR.
- 2 Claude Code hooks are active, and secrets are scanned before each commit.

## Starting point

On `main` from HW4/HW5: F1 fingering chart (`/chart`), F2 pitch-to-note logic, F3 AC2 volume gate and F3 AC4 hold-to-hit logic (no page yet), skills `/add-feature` and `/fix-issue`, Playwright MCP. 4 open issues (#2, #6, #7, #8) stay in the backlog for Sprint 2 if there is time.

## Backlog

Each row is a GitHub issue (label `sprint-1`) with the acceptance criteria below. Branch per issue.

| # | Item | Owner | Size |
|---|---|---|---|
| S1-1 [#12](https://github.com/nkaplun/ocarina-coach/issues/12) | Database: Neon Postgres + Prisma schema | Nicholas | M |
| S1-2 [#13](https://github.com/nkaplun/ocarina-coach/issues/13) | Sign-in with learner / teacher roles (Auth.js) | Nicholas | M |
| S1-3 [#14](https://github.com/nkaplun/ocarina-coach/issues/14) | Vercel: preview deploy per PR, production on merge to `main` | Nicholas | S |
| S1-4 [#15](https://github.com/nkaplun/ocarina-coach/issues/15) | Claude Code hooks: format on edit, tests on stop | Nicholas | S |
| S1-5 [#16](https://github.com/nkaplun/ocarina-coach/issues/16) | F5 AC2: save a practice result (TDD) | Nicholas | M |
| S1-6 [#17](https://github.com/nkaplun/ocarina-coach/issues/17) | CI workflow: lint, format, typecheck, unit tests, audit | Kishan | M |
| S1-7 [#18](https://github.com/nkaplun/ocarina-coach/issues/18) | Gitleaks pre-commit secrets scan | Kishan | S |
| S1-8 [#19](https://github.com/nkaplun/ocarina-coach/issues/19) | F3 live practice page (TDD) | Kishan | L |
| S1-9 [#20](https://github.com/nkaplun/ocarina-coach/issues/20) | Spike: Claude credential for AI PR review in CI | Kishan | S |

S1-5 and S1-8 are built at the same time in separate worktrees, and each PR is reviewed with the writer/reviewer pattern (see "How we work").

### S1-1 (#12) Database
- AC1: Prisma schema has `User` (id, email, name, role: `LEARNER` | `TEACHER`) and `PracticeResult` (id, userId, targetNote, detectedNote, cents, hit, createdAt), plus the tables Auth.js needs.
- AC2: `DATABASE_URL` is read from env only; `.env.example` lists every variable with no real values.
- AC3: `npx prisma migrate deploy` runs cleanly on a fresh Neon branch.

### S1-2 (#13) Sign-in with roles
- AC1: A signed-out user sees a "Sign in" button; signing in uses GitHub through Auth.js.
- AC2: On first sign-in the user picks learner or teacher; the choice is saved to `User.role`.
- AC3: Pages under `/progress` and `/teacher` redirect signed-out users to sign-in.
- AC4: `/teacher` returns 403 for a learner (role checked on the server, not only hidden in the UI).

### S1-3 (#14) Vercel
- AC1: Every PR gets a Vercel preview URL posted on the PR.
- AC2: Merging to `main` deploys to production; the production URL is in the README.
- AC3: Env vars (`DATABASE_URL`, `AUTH_SECRET`, GitHub OAuth client ID/secret) are set in Vercel, not in the repo.

### S1-4 (#15) Hooks (`.claude/settings.json`)
- AC1: PostToolUse on `Edit|Write` runs Prettier on the edited file.
- AC2: Stop hook runs `npm test` and reports failures back to Claude.
- AC3: Screenshot or log of each hook firing saved to `docs/p3/evidence/`.

### S1-5 (#16) F5 AC2: save a practice result (TDD)
- AC1: `POST /api/results` saves `{ targetNote, detectedNote, cents, hit }` for the signed-in user.
- AC2: Body is validated with a schema; bad note names, cents outside -50..50, or extra fields return 400 and nothing is saved.
- AC3: Signed-out requests return 401. The user ID comes from the session only, never from the request body.
- AC4: Red commit before green commit for each AC.

### S1-6 (#17) CI workflow (`.github/workflows/ci.yml`)
- AC1: Runs on every PR and on push to `main`.
- AC2: Separate jobs (or steps) for ESLint, `prettier --check`, `tsc --noEmit`, Vitest, `npm audit --audit-level=high`.
- AC3: A failing job blocks the PR (branch protection on `main` requires CI).
- AC4: Badge in the README.

### S1-7 (#18) Gitleaks
- AC1: A pre-commit hook runs Gitleaks on staged files and blocks the commit if it finds a secret.
- AC2: Setup steps for a fresh clone are in the README.
- AC3: Evidence: screenshot of a blocked commit with a fake key, saved to `docs/p3/evidence/`.

### S1-8 (#19) F3 live practice page (TDD)
- AC1 (F3 AC1): Explains why it needs the mic before asking; shows a clear message if access is denied.
- AC2 (F3 AC3): Shows the target note's fingering, the detected note, a flat / in tune / sharp meter, and green/red match.
- AC3 (F3 AC2, AC4): Uses the existing volume gate and 0.5 s hold logic from `src/lib/practice/`.
- AC4: Stops mic tracks and closes the `AudioContext` on leaving the page.
- AC5: When signed in, a hit is sent to `POST /api/results` (S1-5). Signed-out users can still practice; nothing is saved.
- AC6: Red commit before green commit for each AC. Tests mock `getUserMedia` and `AudioContext`; no real mic.

### S1-9 (#20) Spike: AI PR review credential
- AC1: Find out whether `anthropics/claude-code-action` can run with a token from `claude setup-token` (personal subscription) as a repo secret.
- AC2: Write the answer and the chosen approach in this doc under "Decisions" by Fri.

## Definition of Done (every issue)

- [ ] Acceptance criteria met and checked by the other partner
- [ ] Tests written first for feature work (`[red]` commit before `[green]`)
- [ ] `npm test`, `npm run typecheck`, `npm run lint` pass locally and in CI
- [ ] PR links the issue, includes the AI disclosure block, and has a C.L.E.A.R. review from the other partner
- [ ] Vercel preview checked by the reviewer
- [ ] Claude session exported to `docs/p3/logs/`

**Security criteria (also part of Done):**
- [ ] No secrets in code or commits (Gitleaks passes); new env vars added to `.env.example` only
- [ ] Every server route checks the session, and every DB query is scoped to the session's user ID (OWASP A01)
- [ ] All input validated with a schema at the server boundary before any DB call (OWASP A05)
- [ ] No new dependency without `npm audit` showing no high or critical issues (OWASP A03)
- [ ] No audio leaves the browser; only note, cents, hit, and time are saved

## How we work

- **Branches:** `feat/<issue#>-short-name` or `fix/<issue#>-short-name`, one per issue.
- **Worktrees:** S1-5 and S1-8 are built in parallel, each in its own worktree. Screenshot `git worktree list` to `docs/p3/evidence/`.
- **Writer/reviewer:** the author's Claude session writes the PR. The other partner reviews in a fresh Claude session and posts the review as a PR comment with C.L.E.A.R. headings (Context, Logic, Evidence, Architecture, Risk). The human reviewer reads it, adds their own notes, then approves.
- **AI disclosure** at the end of every PR description:
  ```
  AI disclosure: ~X% AI-generated | Tool: Claude Code (model) | Human review: <what you checked>
  ```
- **Standups:** 3 each this sprint (Thu, Fri, Sat morning) in `docs/p3/standups/sprint-1.md`. Each of us commits our own entries.

## Schedule

| Day | Nicholas | Kishan |
|---|---|---|
| Thu 12/11 | S1-1, S1-2; create Neon + Vercel accounts, add Kishan | S1-6, S1-7, S1-9 |
| Fri 12/12 | S1-3, S1-4, S1-5 (worktree) | S1-8 (worktree) |
| Sat 12/13 a.m. | Review S1-8 PR; Sprint 1 retro | Review S1-5 PR; Sprint 1 retro |

## Risks

| Risk | Plan |
|---|---|
| AI PR review needs a credential the campus deal doesn't cover | S1-9 spike Thu. Fallback: run `claude -p` review locally, post it as a PR comment, note the gap. |
| Mic behaves differently on deployed HTTPS vs localhost | Test F3 on the first Vercel preview, not only locally. |
| S1-8 depends on S1-5's API | Agree on the request body now (S1-5 AC1). S1-8 can merge first with the save call behind a check for the API. |
| New dependencies (Prisma, Auth.js, pitchy, zod) need approval in `.claude/settings.json` | Approve each one in the session; run `npm audit` after each. |

## Decisions

- Sign-in uses GitHub (Auth.js) instead of email links. Every tester and grader has a GitHub account, setup takes minutes, and email links would need a sending service whose free tier only sends to the owner's address. PRD F5 AC1 updated to match.
- Teacher view is simplified to "see all learners' results". No classes or invites.
- S1-9 (#20): yes. `anthropics/claude-code-action` runs with a token from `claude setup-token`, stored as the `CLAUDE_CODE_OAUTH_TOKEN` repo secret, with no API key. Passing the job's own `GITHUB_TOKEN` skips the Claude GitHub App, so there's no app install and no `id-token: write`. Comments post as `github-actions[bot]`. Answered Dec 12 in chat; shown working on Dec 15 by the AI review run on PR #42 (run 49640898314).

## Retro (Sun Dec 14)

The sprint was planned to end Saturday noon. It ran to Sunday morning, because reviews and their fixes happened in one batch instead of as each PR opened.

**Outcome against the sprint goal**

| Goal | Result |
|---|---|
| Production URL on Vercel, preview per PR | Done (#14, PR #25) |
| Sign in and pick a role | Done (#13, PR #23) |
| Save a hit for the signed-in learner | Done (#16, PR #27), checked end to end (201 + row in Neon) |
| CI on every PR | Done (#17, PR #29): ESLint, Prettier, Typecheck, Vitest, npm audit |
| 2 Claude Code hooks | Done (#15, PR #26) |
| Gitleaks before each commit | Moved to Sprint 2 (#18) |
| F3 live practice page | Moved to Sprint 2 (#19) |
| Package conflict that blocked a clean install | Fixed (#21, PR #28) |
| AI PR review credential (spike) | Answered (#20): `claude setup-token` as a repo secret |

**What went well**
- Test-first held up: every feature PR has `[red]` commits before `[green]`, and the red commits fail on behavior, not on missing imports.
- Reviews were deep. Running each review in a fresh Claude session with C.L.E.A.R. headings, then re-running the checks on a clean checkout, found a real session-token leak (#23 B1), a status-code gap only visible in a production build (B2), and two session logs that leaked account names.
- The `/fix-issue` skill plus a short follow-up message per issue kept every session on the same steps: plan, approval, tests, checks, PR, log.
- A separate worktree for #16 kept two sessions from switching branches under each other (that happened once before the worktree, on #13).

**What didn't**
- Nothing merged until Sunday. Stacked PRs (#22 → #23 → #27) meant one fix at the bottom had to be carried up through every branch.
- Two session logs leaked other account names through the redaction script itself. Fixing that needed a history rewrite and force pushes on four branches.
- GitHub sign-in doesn't work on Vercel preview links, so every signed-in check had to be done locally.
- The `/fix-issue` skill still defaults to `fix/` branches and the HW5 screenshot folder, so every session needed the same corrections.

**What we change in Sprint 2**
- Review and merge each PR as soon as it is ready instead of stacking more than two.
- Search every session log for emails, account names and home paths before committing it (now a rule in `docs/claude/workflow.md`).
- Post a standup at the start and end of each work block.
- Keep the remaining scope to what the rubric needs: practice page, E2E test, security sub-agent, AI review, Gitleaks, docs.
