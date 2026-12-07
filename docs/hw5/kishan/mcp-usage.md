# Playwright MCP: how I set it up and used it

Kishan Kumar, HW5. The team's shared setup notes and the F1 browser demo are in [`../mcp-setup.md`](../mcp-setup.md). This page covers how I connected to that server and how my `/fix-issue` skill uses it.

## Setup

I didn't add a server of my own. The Playwright server is committed at project scope in [`.mcp.json`](../../../.mcp.json) (commit `a230332`), so everyone who clones the repo gets the same config:

```json
"playwright": {
  "type": "stdio",
  "command": "npx",
  "args": ["@playwright/mcp@latest", "--headless", "--output-dir", "./docs/hw5/screenshots"]
}
```

1. **Approved the shared server on first launch.** The first time I started `claude` in my clone after `.mcp.json` arrived, Claude Code asked whether to trust the servers in the project's `.mcp.json`. I approved `playwright`. Claude Code stores that choice in `.claude/settings.local.json` (`"enabledMcpjsonServers": ["playwright"]`). That file is per-machine and isn't committed (my global git ignore excludes it), so each teammate approves the server once on their own machine.
2. **Confirmed with `/mcp`.** `playwright` showed as connected, listed under "Project MCPs" from the repo's `.mcp.json`, with 25 tools. Screenshot: [`screenshots/mcp-connected-kishan.png`](screenshots/mcp-connected-kishan.png). The other servers in that panel come from my personal Claude account, not the repo.

Before writing `/fix-issue` v2 I took a test screenshot to see where files land ([`skill-iteration.md`](skill-iteration.md)). A relative `filename` such as `docs/hw5/kishan/screenshots/<name>.png` resolves from the repo root. Everything else the server writes goes to its `--output-dir`.

### Setting it up from a fresh clone

I set the server up in my existing clone, not a fresh one. These steps are for anyone starting from scratch:

```bash
git clone https://github.com/nkaplun/ocarina-coach && cd ocarina-coach
npm ci --legacy-peer-deps   # see README "Run it"
npx next typegen
npm run dev                 # Playwright opens the app; it doesn't start it
claude                      # approve "playwright" when asked, then run /mcp
```

A fresh clone has no `.claude/settings.local.json`, so Claude Code should ask for approval, and the server comes only from the committed `.mcp.json`.

## What it enables

The unit tests run in jsdom, which has a DOM but no layout and no rendering. A test can check that `FingeringPanel` renders `<a href="/chart?note=A4">`. It can't show what the learner sees on the page, or where a click actually goes. With the Playwright MCP, Claude drives a real headless Chromium against the dev server and can:

- read the page's accessibility tree (`browser_snapshot`), the same structure a screen reader gets, and check roles, text and link targets in it
- click like a user (`browser_click`) and check where it lands
- save screenshots (`browser_take_screenshot`) as before and after evidence a reviewer can see without running the app

This matters most when an issue's "Done when" items are URLs. Test, typecheck and lint can all pass while the page is still wrong. The browser check is what shows the issue is fixed.

## Workflow: `/fix-issue` v2 on #9

[Issue #9](https://github.com/nkaplun/ocarina-coach/issues/9) asked for the invalid-note messages on `/chart` to suggest a next step. Step 7.4 of [`/fix-issue` v2](../../../.claude/skills/fix-issue/SKILL.md) requires a Playwright check for any change to what renders. Full run: [`session-log-v2-issue9.md`](session-log-v2-issue9.md). Merged in [PR #10](https://github.com/nkaplun/ocarina-coach/pull/10).

1. **Reproduce before planning** (log lines 18–33). Claude started `npm run dev` and opened `/chart?note=G4`, `G6` and `banana`. All three showed only the alert, with no link after it. Claude saved the `-before` screenshots.
2. **The plan names the browser check** (lines 118–121): `browser_snapshot` on all three URLs, `-after` screenshots, and deleting Playwright's leftover files. I approved the plan.
3. **Fix test-first.** Two red → green cycles of unit tests in jsdom, ending at 189 passing tests.
4. **Browser check before the final commit** (lines 612–626). Claude checked the "Done when" items in the accessibility tree:
   - `/chart?note=G4`: alert unchanged, plus a "Try A4" link to `/chart?note=A4`
   - `/chart?note=G6`: alert unchanged, plus a "Try F6" link to `/chart?note=F6`
   - `/chart?note=banana`: alert unchanged, plus a "Pick a note from the list" link to `#note-picker`, and that target exists
   - invalid pages show no drawing, no heading and no Hz (F1 AC6)
   - clicking "Try A4" opens A4 with its heading, 440.0 Hz and the drawing
5. **Commit and clean up.** Claude committed the fix with `Closes #9`, then the screenshots as `docs(hw5): screenshots for #9` (`91f70d1`). It then deleted Playwright's leftover files and stopped the dev server.

Claude made 25 Playwright calls in the run: 11 to reproduce and 14 to verify.

### Screenshots

| Case                  | Before                                                             | After                                                            |
| --------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------- |
| G4 (below range)      | [issue-9-g4-before.png](screenshots/issue-9-g4-before.png)         | [issue-9-g4-after.png](screenshots/issue-9-g4-after.png)         |
| G6 (above range)      | none (see "Issues I hit")                                          | [issue-9-g6-after.png](screenshots/issue-9-g6-after.png)         |
| `banana` (not a note) | [issue-9-banana-before.png](screenshots/issue-9-banana-before.png) | [issue-9-banana-after.png](screenshots/issue-9-banana-after.png) |

G4 before and after:

![G4 before: the out-of-range alert with nothing after it](screenshots/issue-9-g4-before.png)

![G4 after: the same alert, followed by a "Try A4" link](screenshots/issue-9-g4-after.png)

## Issues I hit

### Parallel Playwright calls raced

While reproducing, Claude sent several Playwright calls at once, and 2 of the 6 failed (log lines 25–28). Every call drives the same browser tab, so the next navigation could start before the previous screenshot was taken, and the `banana` screenshot captured the page while it was still loading. Claude spotted the problem ("The parallel calls raced") and redid the shots one at a time.

One side effect: there's no G6 before screenshot. G6's before state only appears in the text of a failed snapshot call (line 32), which showed the same bare alert. No calls failed in the verification pass.

**Lesson:** navigate, snapshot, then screenshot, one call at a time. Don't batch calls that share a page.

### Leftover `page-*.yml` and `console-*.log` files

On every page load, the server writes a `page-<timestamp>.yml` accessibility snapshot and a `console-<timestamp>.log` to its `--output-dir`, which is `docs/hw5/screenshots/`. Git doesn't track them, so a broad `git add docs/` would commit them by accident. The #9 run left 17 of them, 8 of those during reproduction alone. Claude listed the untracked files, deleted only the ones this run had created, and staged none of them (lines 121, 632–643 and 880). The shared F1 demo kept its files as evidence in `docs/hw5/screenshots/browser-records/`. In a fix run they're just clutter.

## Next

- `/fix-issue` step 7.4 should say to make Playwright calls one at a time. It should also name `console-*.log`, since it currently mentions only `page-*.yml` (Claude deleted both anyway).
- A `.gitignore` entry for `docs/hw5/screenshots/page-*.yml` and `console-*.log` would stop accidental staging. Files already tracked in `browser-records/` wouldn't be affected.
- F3 (microphone) can't be checked this way until Chrome's fake-media flags are set up (see [`../mcp-setup.md`](../mcp-setup.md)).
