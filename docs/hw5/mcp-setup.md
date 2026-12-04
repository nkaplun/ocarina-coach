# MCP setup: Playwright

## What it enables

The Playwright MCP server gives Claude Code a real Chromium browser as a set of tools: open a URL, click, read the page's accessibility tree, run JavaScript in the page, resize the window, and take screenshots. Before this, Claude could only check the app through unit tests in jsdom (a fake browser with no layout and no rendering). With it, Claude can check the running app the way a learner sees it.

I chose Playwright over the other options because Ocarina Coach has no database yet (Postgres comes with F5), so a database MCP server would have nothing to query. The app's risk right now is in what renders: the SVG chart, its accessible label, and the layout on a phone.

## Setup (how to reproduce)

Needs Node 18+ and Claude Code. Run from the repo root.

```bash
claude mcp add --scope project playwright -- npx @playwright/mcp@latest --headless --output-dir ./docs/hw5/screenshots
```

- `--scope project` writes the config to `.mcp.json` in the repo, so it is committed and anyone who clones the repo gets the same server. (The default scope would put it in my personal config only.)
- `--headless` runs the browser without a window.
- `--output-dir` is where screenshots and page records are saved.

Resulting `.mcp.json`:

```json
{
  "mcpServers": {
    "playwright": {
      "type": "stdio",
      "command": "npx",
      "args": ["@playwright/mcp@latest", "--headless", "--output-dir", "./docs/hw5/screenshots"],
      "env": {}
    }
  }
}
```

Version used: `@playwright/mcp` 0.0.86. It used the Chrome already installed on my Mac. If Chrome is missing, run `npx playwright install chromium`.

### Check it works

1. Start Claude Code in the repo with `claude`. The first time, it asks whether to trust the project's `.mcp.json` servers. Approve `playwright`.
2. Run `/mcp`. `playwright` should show as connected.
3. Start the app in another terminal with `npm run dev`, then ask Claude: "Use Playwright to open http://localhost:3000/chart and take a screenshot."

### Headless (scripted) version

This is how the demo below was run, so it is fully repeatable:

```bash
npm run dev &   # app on http://localhost:3000
claude -p "<prompt from docs/hw5/logs/mcp-demo-f1-browser-check.md>" \
  --mcp-config .mcp.json --strict-mcp-config \
  --allowedTools "mcp__playwright" \
  --permission-mode acceptEdits
```

`--strict-mcp-config` loads only this repo's server, not my personal ones. `--allowedTools "mcp__playwright"` pre-approves every Playwright tool, because a headless run has no one to click "allow".

## Demo task: browser acceptance check of F1

**Task:** check every F1 acceptance criterion in a real browser, using only Playwright tools, and write a pass/fail report with evidence.

- Full session log: `docs/hw5/logs/mcp-demo-f1-browser-check.md`
- Report Claude wrote: `docs/hw5/mcp-demo-report.md`
- Screenshots: `docs/hw5/screenshots/f1-c5.png`, `f1-a4.png`, `f1-f6.png`, `f1-invalid-g4.png`, `f1-c5-mobile.png`
- Accessibility snapshots and console logs from each page: `docs/hw5/screenshots/browser-records/`

**What Claude did** (30 tool calls, 78 seconds): opened `/chart`, read the accessibility tree to count the 21 note links, clicked C5, F6 and A4 like a user, counted filled and open SVG holes, read the drawing's screen-reader label, checked the Hz text, tried an out-of-range note (G4) and a nonsense one (`banana`), resized to an iPhone-sized 390×844 window, and checked the console for errors.

**Result:** all six F1 ACs pass. No bugs. It found 4 usability issues that unit tests could never catch, because they are about real layout: note buttons are 34 px tall on a phone (below the usual 44 px touch target), and on a phone the 5-row note grid pushes the drawing halfway down the screen.

## Things to know

- The dev server has to be running first. Playwright opens the app; it doesn't start it.
- Each navigation saves a `.yml` snapshot and a `.log` file in the output folder. Useful evidence, but noisy. I moved them to `browser-records/`.
- Microphone features (F3) will need Chrome's fake-media flags (`--use-fake-device-for-media-stream`) to be tested this way. Not set up yet.
