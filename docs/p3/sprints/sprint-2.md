# Sprint 2 (Sun Dec 14 to Mon Dec 15, 11:59pm)

Planned Sun Dec 14 after the Sprint 1 retro. Drafted by Nicholas; Kishan owns updates and the retro.

## Sprint goal

**Ship a complete, deployed app with both roles working and every rubric item in the repo by Monday night.**

- A learner can practice a note on the live site and see their progress.
- A teacher can see every learner's results by note.
- CI has 8 stages: lint, Prettier, typecheck, unit tests, E2E, npm audit, AI review, plus Vercel preview and production deploys.
- Submission docs are indexed in `docs/p3/README.md`.

## Backlog

| Issue | Item | Owner |
|---|---|---|
| [#30](https://github.com/nkaplun/ocarina-coach/issues/30) | Learner progress page (TDD) | Nicholas |
| [#31](https://github.com/nkaplun/ocarina-coach/issues/31) | Teacher page: each learner's results by note (TDD) | Nicholas |
| [#24](https://github.com/nkaplun/ocarina-coach/issues/24) | Real home page and tab title (TDD) | Nicholas |
| [#19](https://github.com/nkaplun/ocarina-coach/issues/19) | F3 live practice page (TDD), carried from Sprint 1 | Kishan |
| [#18](https://github.com/nkaplun/ocarina-coach/issues/18) | Gitleaks pre-commit, carried from Sprint 1 | Kishan |
| [#35](https://github.com/nkaplun/ocarina-coach/issues/35) | Playwright E2E test in CI | Kishan |
| [#36](https://github.com/nkaplun/ocarina-coach/issues/36) | security-reviewer sub-agent with one logged run | Kishan |
| [#37](https://github.com/nkaplun/ocarina-coach/issues/37) | AI PR review job in CI (Nicholas adds the token secret) | Kishan |
| | Branch protection on `main` with the CI checks required (#17 AC3) | Nicholas |
| | CLAUDE.md v2, README with architecture diagram, submission index | Nicholas |
| | Reflections (500 words each), blog post, video, showcase form | Both |

Definition of Done (including the security criteria) is unchanged from Sprint 1: see `docs/claude/security.md` and `docs/p3/sprints/sprint-1.md`.

## Merge order

1. #22 → #23 → #27 (stacked: database, sign-in, save results)
2. #25, #26 (independent)
3. #32 → #33 → #34 (stacked on #27: progress, teacher, home)
4. Kishan's #19, #18, #35, #36, #37 as they are reviewed
5. The docs PR last

## Schedule

| When | Nicholas | Kishan |
|---|---|---|
| Sun | Fix Sprint 1 review items; build #30, #31, #24; docs | Practice page #19; Gitleaks #18 |
| Mon morning | Review Kishan's PRs; token secret; branch protection | E2E #35, security sub-agent #36, AI review #37 |
| Mon evening | Reflection; final check of every link in `docs/p3/README.md`; submit | Reflection; Sprint 2 retro |
| Both, Mon | Record the video, publish the blog post, fill in the showcase form | |

## Risks

| Risk | Plan |
|---|---|
| The practice page is the core feature and lands last | If it slips, the E2E test covers `/chart` and the practice page ships in the follow-up issue. |
| Teacher view needs a second GitHub account to check live | Kishan signs in on production and picks Teacher. |
| The AI review job uses one person's Claude plan | Limit it to `pull_request` opened/synchronize. |

## Retro (Kishan, Mon)

**What went well**
-

**What didn't**
-

**What we would change**
-
