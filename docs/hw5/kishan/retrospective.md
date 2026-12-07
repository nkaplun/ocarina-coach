# Retrospective: /fix-issue and the Playwright MCP

Kishan Kumar, HW5. Sources: [`skill-iteration.md`](skill-iteration.md), the session logs for [#4 (v1)](session-log-v1.md), [#9 (v2)](session-log-v2-issue9.md) and [#3 (v2)](session-log-v2-issue3.md), [`mcp-usage.md`](mcp-usage.md), and PRs #5, #10 and #11.

## 1. How /fix-issue changed my workflow

I ran the skill three times. v1 fixed #4 (ESLint now ignores `coverage/`, PR #5). v2 fixed #9 (a UI change on `/chart`, PR #10) and #3 (README setup steps, PR #11). Both v2 runs followed the same path: read the issue and quote its "Done when", reproduce the problem, stop with a plan, fix, re-run the "Done when" check, then open a PR ending in `Closes #n`. All three PRs closed their issue on merge.

What got easier:

- **I approve the plan before any edit.** In the #4 run, v1's whole plan was one sentence, and the next action was editing `eslint.config.mjs`. I never approved it. With v2, the #3 plan raised a real decision: `README.md` already failed Prettier, so the skill's rule to format every changed file would have re-padded an unrelated table. Claude asked, and I chose to keep the diff to "Run it". The extra approval message per run is worth it.
- **The "Done when" check is the proof, not test, typecheck and lint.** In #4, `npm run lint` exits 0 while the warning is still there, so the standard checks would have passed without the fix. In #3, test and typecheck would likely pass in my own checkout either way, because it already has `node_modules/` and `.next/`. Only a throwaway fresh clone showed the ERESOLVE and `LayoutProps` errors. Only following the new README in a second fresh clone proved the fix.
- **One branch and one PR per issue.** v1 had no branch step, so PR #5 mixed the skill with the #4 fix. v2 proposed `fix/9-…` and `fix/3-…`, so PRs #10 and #11 each hold one issue.
- **Faster merge decisions.** Each v2 PR lists the "Done when" items with before and after results, and #10 links screenshots. No teammate reviewed these PRs, but that evidence made my own decision to merge faster.

The shared permission rules also caught something. In the #3 run, Claude's fresh-clone check started with `rm -rf` on a scratch folder. It came back "Not run · permission denied · rule from shared project settings" (log line 180), because `.claude/settings.json` denies `Bash(rm -rf:*)`. Claude dropped the `rm -rf`, since the folder didn't exist yet, and split the check into plain steps. The rule was written to protect the repo, but it also applies to throwaway folders. I think that's the right trade-off for a deny rule.

## 2. What the Playwright MCP enabled

Unit tests run in jsdom, which has a DOM but no layout or rendering. They can check that `FingeringPanel` renders `<a href="/chart?note=A4">`, but not what a learner sees. In #9, Claude used Playwright to:

- reproduce the bug on the dev server before planning, and save `-before` screenshots
- check every "Done when" item in the page's accessibility tree after the fix
- click "Try A4" and confirm it opens A4 with 440.0 Hz and the drawing
- save before and after screenshots a reviewer can see without running the app

That took 25 Playwright calls: 11 to reproduce and 14 to verify. Before the MCP, Claude couldn't see the page at all, so I would have had to check it myself.

There were rough edges. Parallel calls raced, so one screenshot caught the page while it was loading, and there's no G6 "before" screenshot. Every page load also leaves `page-*.yml` and `console-*.log` files. The #9 run left 17, which Claude had to delete.

## 3. What I'd build next

**/fix-issue v3**, based on the two v2 runs:

1. **One Playwright call at a time.** Navigate, then snapshot, then screenshot, never in a batch. This fixes the #9 race.
2. **A rule for files that were already unformatted.** If a changed file fails `prettier --check` before the edit, don't `--write` it. Format a copy, show that the only differences were already there, and say so in the PR. This makes option (a) from #3 the default, so the skill doesn't have to ask.
3. **Gitignore the Playwright leftovers.** Add `docs/hw5/screenshots/page-*.yml` and `console-*.log` to `.gitignore` so they can't be staged by accident. Also name `console-*.log` in step 7.4, which today mentions only `page-*.yml`.
4. **Scratch clones without `rm -rf`.** Use a new folder name for each check, since the shared settings deny `rm -rf`.

**Hooks.** A `PreToolUse` hook on `git commit` that runs `npm run typecheck` and `npm run lint`. It shouldn't run `npm test`, because red commits are meant to fail tests. CLAUDE.md says typecheck and lint must pass even then. A hook would enforce in the harness what the skill now relies on Claude to remember.

**Sub-agents.**

- **Browser check.** A sub-agent runs the Playwright steps in its own context and returns pass or fail for each "Done when" item, plus the screenshot paths. The #9 log is 883 lines, and 337 of them are diffs of Playwright's console and page files. A sub-agent would keep that noise out of the main session.
- **Review before the PR.** A second sub-agent reads the issue and the diff with fresh context before the PR opens, so the review isn't anchored on the plan that produced the code.
