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

**Outcome against the sprint goal**

| Goal | Result |
|---|---|
| Learner practices a note and sees progress | Done: #19 (PR #41) and #30 (PR #32). Nicholas checked it with a real ocarina on localhost, and the hit showed on `/progress`. |
| Teacher sees each learner's results by note | Done: #31 (PR #33, on `main` via PR #43) |
| Home page | Done: #24 (PR #34, on `main` via PR #43) |
| CI stages | ESLint, Prettier, Typecheck, Vitest and npm audit (PR #29); AI review (PR #42); Vercel preview and production. Build job (PR #40) approved but not merged. E2E (#35) handed to Nicholas. |
| Gitleaks pre-commit (#18) | Handed to Nicholas |
| Security sub-agent (#36) | PR #44 open |
| Branch protection on `main` | Not on yet (`protected: false`) |
| Submission docs | PR #38 open |

**What went well**
- The practice page stayed test-first end to end: 8 `[red]` → `[green]` pairs from me, plus Nicholas's pair that switched saving on. A fake mic that plays generated sine waves meant no test needed a real microphone, and the first real-instrument test (Dec 15) worked.
- Building #19 in its own worktree let it run in parallel with #16, with no sessions switching branches under each other.
- Writing #41's AC5 against what #32 reads (one row per attempt, cents from the target) is what makes the progress page's "usually flat/sharp" label mean something.
- The AI review job ran on its own PR from the first push, and its review found a real hole in its own allow rule (`--body-file <any file>`). Nicholas fixed it in `d5a1a9d`.
- The blind security sub-agent run gave an honest measure: it agreed with every verified-OK item and caught 2 of 8 findings, so we know what it can and can't replace.

**What didn't**
- #19 and #18 slipped from Sprint 1, and I handed Gitleaks (#18) and E2E (#35) to Nicholas (Dec 14, confirmed Dec 15) so I could finish #19, #36 and #37.
- Stacked branches again: #33 and #34 never ran Actions CI, because they were branched before `ci.yml` reached `main`. It was only caught in review.
- My CI (#29) skipped `next build` because Vercel builds every PR. #34 passed all five checks and still failed on Vercel. I had seen that the build needs `DATABASE_URL` in the #23 review (S1) but didn't carry it into CI. #40 fixes this.
- #41 waited a day with saving switched off for #27. Nicholas merged `main` into it, switched saving on and merged it.
- Stale `.next/dev` types from another branch broke typecheck in worktrees after switching branches (#37, #44, #40), so results had to come from clean clones.
- A deny rule on reading `.env*` didn't stop a review session from reading `.env.example` through `git show` (Dec 14).

**What we would change**
- Branch each PR from the current `main`, merge `main` in before asking for review, and make sure `gh pr checks` lists the Actions jobs, not just Vercel.
- Run `next build` in CI from day one, and treat Vercel as the deploy, not the build check.
- Start the setup-only pipeline items (secrets scan, E2E) on day one, not last.
- Deny secret-file reads at the shell level as well (`git show`, `cat`), not only through `Read`.
- Keep AI reviewers advisory, and measure each one against a human review before relying on it. A v2 of the security sub-agent could add the checks it missed (route order, CSRF on route handlers), as listed in #44's evidence file.
