# Project 3 submission: Ocarina Coach

Nicholas Kaplun and Kishan Kumar Selvakumar Anandraj · CS6983 AI Coding · Fall 2026

| | |
|---|---|
| **Live app** | https://ocarina-coach-ashen.vercel.app |
| **Repository** | https://github.com/nkaplun/ocarina-coach |
| **Video demo** | https://drive.google.com/file/d/1H6U7MUyaV5YYMisHzXGf_guorrrL8g89/view?usp=sharing |
| **Blog post** | https://dev.to/nkaplun/what-two-ai-assisted-developers-learned-shipping-an-ocarina-app-in-four-days-4h38 |
| **Reflections** | [Nicholas](reflections/nicholas.md) · [Kishan](reflections/kishan.md) |


## Application

| Requirement | Evidence |
|---|---|
| Real problem, new idea | [PRD](../PRD.md), [proposal scope in PLAN.md](PLAN.md) |
| 2+ user roles | Learner and teacher, picked once at first sign-in: #13 / PR #23. Learner progress #30 / PR #32, teacher view #31 / PR #33 (landed on `main` via PR #43) |
| Deployed, public URL | Vercel, production from `main`, preview per PR: [deploy.md](deploy.md), #14 / PR #25 |
| Next.js full stack, Postgres, auth | Next.js 16 App Router; Neon Postgres + Prisma 7 (#12 / PR #22); Auth.js v5 with GitHub (#13 / PR #23) |
| Architecture diagram | [README → Architecture](../../README.md#architecture) (Mermaid) |

## Claude Code mastery

| Requirement | Evidence |
|---|---|
| CLAUDE.md with @imports | [CLAUDE.md](../../CLAUDE.md) imports `AGENTS.md`, `docs/PRD.md`, [docs/claude/security.md](../claude/security.md), [docs/claude/workflow.md](../claude/workflow.md) |
| CLAUDE.md evolution in git | Rules changelog v0.1 → v2.0 at the bottom of CLAUDE.md; `git log --follow CLAUDE.md` |
| Auto-memory | [evidence/auto-memory.md](evidence/auto-memory.md) |
| Conventions, architecture decisions, testing strategy | CLAUDE.md sections "Architecture decisions" (1-12), "Coding conventions", "Testing strategy (TDD)" |
| 2+ skills, one iterated v1 → v2 | [`/fix-issue`](../../.claude/skills/fix-issue/SKILL.md) and [`/add-feature`](../../.claude/skills/add-feature/SKILL.md), each with `history/SKILL.v1.md`; iteration notes: [docs/hw5/skill-iteration.md](../hw5/skill-iteration.md), [docs/hw5/kishan/skill-iteration.md](../hw5/kishan/skill-iteration.md) |
| Skill usage by the team | `/fix-issue` drove #12, #13, #14, #15, #16 ([logs/](logs/)) and Kishan's #3, #9, #21, #17, #19, #37 |
| 2+ hooks (PostToolUse + quality) | [.claude/settings.json](../../.claude/settings.json), [.claude/hooks/](../../.claude/hooks/): Prettier on edit, tests on stop. Firing live: [evidence/hooks-log.md](evidence/hooks-log.md). #15 / PR #26 |
| MCP server via .mcp.json | [.mcp.json](../../.mcp.json) (Playwright). Use: [docs/hw5/mcp-demo-report.md](../hw5/mcp-demo-report.md), #13 and #14 screenshots in [evidence/](evidence/) |
| Sub-agent | [.claude/agents/security-reviewer.md](../../.claude/agents/security-reviewer.md) (#36 / PR #44), read-only; blind run on PR #27: [evidence](evidence/issue-36-security-review-pr27.md), [posted report](https://github.com/nkaplun/ocarina-coach/pull/27#issuecomment-7751123467) |
| Parallel development with worktrees | #16 built in its own worktree while #15 was open: [evidence/issue-16-worktree-list.md](evidence/issue-16-worktree-list.md); parallel branches `feat/15-claude-hooks`, `feat/16-save-results`, `feat/17-ci-workflow` |
| Writer/reviewer + C.L.E.A.R. on 2+ PRs | Kishan's reviews on PR #22, #23, #25, #26, #27, #32, #33, #34; Nicholas's reviews on PR #29, #41, #42 |
| AI disclosure in PRs | Last line of every PR description since #22 |

## Testing and TDD

| Requirement | Evidence |
|---|---|
| Red → green for 3+ features | `git log --oneline --grep "\[red\]"`: #12 DATABASE_URL, #13 sign-in and roles (5 pairs), #16 save results (3 pairs), #23 B1 session fix, #30 progress (3 pairs, one from review), #31 teacher (3 pairs), #24 home (2 pairs), #19 live practice (9 pairs); F1/F2 from HW4. 39 `[red]` commits on `main` |
| Unit + integration tests (Vitest) | 393 tests at submission; route handler and stores tested with fakes; the practice page is tested with a fake microphone that plays generated sine waves (`src/test/fakeMic.ts`) |
| E2E (Playwright) | [e2e/practice.spec.ts](../../e2e/practice.spec.ts) (#35 / PR #46): the chart path, and the practice page hearing a fake C5 through Chromium's fake mic and scoring a hit |
| 70%+ coverage | 96.3% lines, 95.3% statements over `src/lib` and `src/components` (`npm run coverage`) |

## CI/CD and security

| Stage | Where |
|---|---|
| Lint (ESLint + Prettier) | [ci.yml](../../.github/workflows/ci.yml) jobs ESLint, Prettier (#17 / PR #29) |
| Build | ci.yml job Build, `next build` with a placeholder `DATABASE_URL` (#39 / PR #40) |
| Type checking | ci.yml job Typecheck |
| Unit and integration tests | ci.yml job Vitest |
| E2E tests | ci.yml job E2E, Playwright against `next build` + `next start`; report uploaded on failure (#35 / PR #46) |
| Security scan | ci.yml job npm audit |
| AI PR review | [ai-review.yml](../../.github/workflows/ai-review.yml) (#37 / PR #42); bot comment: [evidence/ai-review.md](evidence/ai-review.md) |
| Preview deploy | Vercel GitHub integration: preview link on every PR ([deploy.md](deploy.md)) |
| Production deploy on merge | Vercel GitHub integration: `main` → production |

| Security gate | Where |
|---|---|
| Pre-commit secrets detection | Gitleaks hook [.githooks/pre-commit](../../.githooks/pre-commit) (#18 / PR #45); [evidence](evidence/issue-18-gitleaks-blocked.md) |
| Dependency scanning | npm audit job in CI; `npm audit` after every install in the PRs |
| Security sub-agent | [security-reviewer](../../.claude/agents/security-reviewer.md) (#36 / PR #44) |
| Security criteria in Definition of Done | [docs/claude/security.md](../claude/security.md), [sprints/sprint-1.md](sprints/sprint-1.md#definition-of-done-every-issue) |
| OWASP Top 10 in CLAUDE.md | [docs/claude/security.md](../claude/security.md), imported by CLAUDE.md |

## Pair process

| Requirement | Evidence |
|---|---|
| 2 sprints with planning and retro | [Sprint 1](sprints/sprint-1.md) (Thu Dec 11 to Sun Dec 14), [Sprint 2](sprints/sprint-2.md) (Sun Dec 14 to Mon Dec 15) |
| GitHub Issues with testable acceptance criteria | Labels [`sprint-1`](https://github.com/nkaplun/ocarina-coach/issues?q=label%3Asprint-1) and [`sprint-2`](https://github.com/nkaplun/ocarina-coach/issues?q=label%3Asprint-2) |
| Branch per issue, PR reviews | `feat/<issue>-...` branches; PRs reviewed by the other partner. Exceptions: #45 (Gitleaks) and #46 (E2E) were merged at 9:30pm on the due date before a partner review, with all CI checks and the AI review green; #43 only re-landed #33 and #34, which Kishan had approved |
| Async standups (3+ per sprint per partner) | [standups/sprint-1.md](standups/sprint-1.md), [standups/sprint-2.md](standups/sprint-2.md) |
| Plan and split | [PLAN.md](PLAN.md) |

## Known limitations

- **Anyone can choose the teacher role.** Roles are picked by the user at first sign-in, and the teacher view shows every learner's name and results. Class invites were cut from P3, so there is no check on who is a teacher. Found by the security sub-agent (M1 in its PR #27 report). Future work: invite-only teacher accounts and classes.
- Practice history is grouped by UTC day.

## Other docs

- Deploy and migrations: [deploy.md](deploy.md)
- Session logs: [logs/](logs/)
- Screenshots and other evidence: [evidence/](evidence/)
- HW4 and HW5 history this project grew from: [docs/hw4/](../hw4/), [docs/hw5/](../hw5/)
