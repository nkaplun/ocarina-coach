# P3 Plan: Ocarina Coach (Dec 11 to Dec 15)

Due **Mon Dec 15, 11:59pm**. We submit one GitHub link, so everything the rubric checks has to be in this repo. Idea is approved.

## Scope

Already on `main` from HW4/HW5: F1 fingering chart, F2 note detection, F3 AC2 (volume gate) and F3 AC4 (0.5 s hold), skills `/add-feature` and `/fix-issue` (each v1 to v2), Playwright MCP in `.mcp.json`.

| Build | Cut to "future work" |
|---|---|
| F3 live practice page (mic, detected note, flat / in tune / sharp meter) | F4 song lessons |
| Login with **learner** and **teacher** roles (Auth.js) | Class invite links, assignments with due dates |
| Save each practice result (note, cents off, time) to Postgres | Agent SDK practice coach |
| Learner progress page: results by note, most-missed notes | |
| Teacher page: every learner's results by note | |

Teacher view is simplified: a teacher sees all learners, no class management. That still gives us 2 roles and a real use case.

## Who does what

Split so we each have about the same number of commits, PRs, and TDD features.

| | Nicholas | Kishan |
|---|---|---|
| **App** | Neon + Prisma schema, Auth.js with roles; F5 save results + learner progress page (TDD); teacher page | F3 live practice page (TDD), wired to save results via the API Nicholas builds |
| **Claude Code** | 2 hooks in `.claude/settings.json` (PostToolUse Prettier on edit; Stop hook runs `npm test`); CLAUDE.md v2: update stack table + OWASP notes for the real auth/DB setup, add a changelog row, show auto-memory in use | `security-reviewer` subagent in `.claude/agents/` and one logged run on a PR |
| **Tests** | Unit + integration for DB/auth/progress code | Playwright E2E with fake mic (`--use-fake-device-for-media-stream` + a WAV file); keep coverage at 70%+ |
| **CI/CD** | Vercel project, preview deploys on PRs, production deploy on merge to `main` | `.github/workflows/ci.yml`: lint + Prettier check, `tsc --noEmit`, Vitest, Playwright, `npm audit`, AI PR review; Gitleaks pre-commit hook |
| **Docs** | Main README (live URL, setup, Mermaid architecture diagram); `docs/p3/README.md` submission index; Sprint 1 plan + retro | Sprint 2 plan + retro; evidence screenshots for CI and agent runs |
| **Both** | Standups, 500-word reflection, reviewing the other's PRs, blog post, video | same |

### Rules we both follow
- **Branch per issue.** Every task above gets a GitHub issue with testable acceptance criteria first, then a branch named `feat/<issue#>-...` or `fix/<issue#>-...`.
- **TDD commits:** `test(...) [red]` committed before `feat(...) [green]`. F3 page (Kishan) and F5 progress (Nicholas) are our TDD features 3 and 4.
- **Worktrees:** F3 (Kishan) and F5 (Nicholas) get built at the same time on Day 2, each in its own worktree (`claude --worktree` or `git worktree add`). Save a screenshot of `git worktree list` to `docs/p3/evidence/`.
- **Writer/reviewer PRs (need 2+, aim for 4):** one Claude session writes the PR; the *other* partner runs a separate Claude session as reviewer and posts a review comment using C.L.E.A.R. headings. Every PR description ends with an AI disclosure block:
  ```
  AI disclosure: ~X% AI-generated | Tool: Claude Code (model) | Human review: <what you checked>
  ```
- **Session logs:** export (`/export`) the Claude session for every feature into `docs/p3/logs/`. Check that they contain no personal connector info before committing.

## Day by day

| Day | Nicholas | Kishan | Both |
|---|---|---|---|
| **Thu 12/11** | Sprint 1 plan doc; create issues; Neon + Prisma + Auth.js with roles | CI workflow (lint, typecheck, unit, audit); Gitleaks pre-commit | Standup #1 |
| **Fri 12/12** | Vercel preview + prod deploy; hooks; F5 in a worktree (TDD) | F3 practice page in a worktree (TDD) | Standup #2; writer/reviewer PR #1 and #2 |
| **Sat 12/13** | Progress + teacher pages; CLAUDE.md v2 update | Playwright E2E + add it to CI; security subagent run; AI PR review step | **Sprint 1 retro + Sprint 2 plan** (morning); Standup #3 (Sprint 1) and #1 (Sprint 2) |
| **Sun 12/14** | README + Mermaid diagram; submission index; UI polish | Coverage to 70%+; get every CI stage green; evidence screenshots | Standup #2; record video; draft blog |
| **Mon 12/15** | Reflection | Reflection | Standup #3; **Sprint 2 retro**; publish blog; showcase form; final check that every link in `docs/p3/README.md` works; submit the GitHub link before the 11:59pm deadline |

## Where things live in the repo

```
README.md                      live URL, setup, Mermaid diagram, links to everything below
CLAUDE.md                      already has @imports, testing strategy, OWASP; needs a P3 update
.claude/settings.json          2 hooks
.claude/skills/                add-feature, fix-issue (v1 in history/)
.claude/agents/                security-reviewer.md
.mcp.json                      Playwright MCP
.github/workflows/ci.yml       8 stages
docs/p3/README.md              submission index: one line + link per rubric item
docs/p3/sprints/               sprint-1.md, sprint-2.md (plan + retro each)
docs/p3/standups/              sprint-1.md, sprint-2.md (dated entries, each of us commits our own)
docs/p3/reflections/           nicholas.md, kishan.md (500 words each)
docs/p3/logs/                  exported Claude sessions
docs/p3/evidence/              screenshots (worktrees, CI green, hooks firing, agent output)
```

Blog URL, video URL, and production URL go in `docs/p3/README.md` and the main README.

## Standup format (3 per sprint each)

```
### 2026-12-12 - Kishan
Done: ...
Next: ...
Blocked: ...
```

## Open questions
1. **AI PR review in CI needs a Claude credential.** The campus agreement does not cover API keys. Option: `claude-code-action` with `claude_code_oauth_token` from `claude setup-token` on a personal subscription. Kishan to check Thursday; if neither of us can, we run `claude -p` review locally and post it, and note the gap.
2. **Who owns the Neon and Vercel accounts:** Nicholas, adds Kishan.
