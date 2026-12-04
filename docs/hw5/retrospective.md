# HW5 Retrospective: Custom Skill + MCP Integration

Nicholas Kaplun, December 2026. Project: Ocarina Coach (P3).

## How did the custom skill change my workflow?

In HW4 I ran Explore, Plan, Implement, Commit and red-green-refactor TDD by pasting long prompts from a runbook. Every feature started with me retyping the same rules: quote the AC, branch, write the failing test first, use this commit format, run these three checks. The `/add-feature` skill turns all of that into one line: `/add-feature F3 AC4`.

What became easier:

- **Starting a feature takes one line instead of a page of prompt.** The process is the same every time because it lives in a file, not in my memory of what I typed last time.
- **Running it without watching.** Because the skill is self-contained, I could run it headless (`claude -p "/add-feature F3 AC4"`) and read the log afterward. Both F3 ACs were built that way, about 80 to 115 seconds each.
- **Reviewing the result.** v2's fixed report (what it does, decisions to confirm, commits, checks, what's next) means I read the same five sections every time. The "Decisions to confirm" list is the part I actually need as the product owner.

The most useful lesson came from iterating. v1 was a reasonable-looking list of steps, but the first real run showed that the problems were around the code, not in it. Claude formatted the whole repo and touched 13 unrelated docs. It skipped the plan step without saying so. It made up a volume threshold and flagged it only by luck. None of that showed up when I read v1. It only showed up in a real run. v2 fixed each one with a concrete rule, and run 2 confirmed every fix. Run 2 also turned up a new problem: the skill told Claude to run `npx prettier`, but my permission file doesn't allow it. **A skill and the permission settings have to agree**, or the skill asks for something the harness will block. I would not have predicted that without running it.

The other change is how I think about ambiguity. CLAUDE.md says "if an AC is ambiguous, ask." That works in a chat but not in a headless run. v2 replaces "ask" with "decide, write it down, and list it." For F3 AC4 that produced seven explicit decisions (does exactly 500 ms count, does a hit stay a hit, what if timestamps go backwards). That is a better spec review than I would have done by hand.

## What did MCP integration enable that wasn't possible before?

Before Playwright, Claude's only view of the app was unit tests in jsdom, a simulated browser with no real layout. It could prove the chart component renders 12 circles, but not that a learner on a phone can see the chart after tapping a note.

With the Playwright MCP server, Claude ran a full acceptance check of F1 in a real browser in 78 seconds: it clicked through notes like a user, read the screen-reader labels from the accessibility tree, tried invalid input, resized to a phone screen, and took screenshots as evidence. All six F1 ACs passed. More importantly, it found four usability issues that no unit test could, because they are about real pixels: 34 px note buttons (under the usual 44 px touch target) and a 5-row note grid that pushes the chart halfway down a phone screen.

It also closed a gap from HW4, where the "chart screenshot" step was manual and I never did it. Now screenshots come out of a repeatable command.

## What would I build next?

1. **A `/verify-ui` skill (or a `--ui` mode for `/add-feature`)** that runs the Playwright check after any change to `src/components` or `src/app`. Then the TDD loop ends with a browser check instead of stopping at jsdom.
2. **A PostToolUse hook** that runs `npx prettier --write` on each file Claude edits. Formatting is the step that failed in both skill runs. A hook makes it automatic instead of an instruction Claude might skip or be blocked from.
3. **A reviewer subagent** in `.claude/agents/` that reads a feature branch's diff against the AC and the plan file before I merge, as a second check on the work `/add-feature` produced.
4. **Fake-mic browser tests for F3.** Chrome can feed a WAV file as the microphone (`--use-fake-device-for-media-stream`). With a recorded C5, Playwright could test live practice end to end.
5. **A Postgres MCP server** once F5 (accounts and progress) exists, so Claude can check that practice results are actually saved.
