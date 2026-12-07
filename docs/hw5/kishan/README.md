# HW5: Kishan Kumar

My HW5 deliverables are the `/fix-issue` skill, its runs on three GitHub issues, and how I used the Playwright MCP. The team's shared HW5 index is [`../README.md`](../README.md).

## Skill

| Deliverable                   | Where                                                                                                                      |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `/fix-issue` v2 (live)        | [`.claude/skills/fix-issue/SKILL.md`](../../../.claude/skills/fix-issue/SKILL.md) (commit `40ebbae`)                       |
| `/fix-issue` v1               | [`.claude/skills/fix-issue/history/SKILL.v1.md`](../../../.claude/skills/fix-issue/history/SKILL.v1.md) (commit `04101d0`) |
| v1 → v2: what changed and why | [`skill-iteration.md`](skill-iteration.md)                                                                                 |

## Skill runs

| Run | Skill | Issue                                                                                                             | PR                                                      | Session log                                            |
| --- | ----- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------ |
| 1   | v1    | [#4](https://github.com/nkaplun/ocarina-coach/issues/4) chore: make `eslint.config.mjs` ignore `coverage/`        | [#5](https://github.com/nkaplun/ocarina-coach/pull/5)   | [`session-log-v1.md`](session-log-v1.md)               |
| 2   | v2    | [#9](https://github.com/nkaplun/ocarina-coach/issues/9) feat(F1): suggest a next step on the invalid-note message | [#10](https://github.com/nkaplun/ocarina-coach/pull/10) | [`session-log-v2-issue9.md`](session-log-v2-issue9.md) |
| 3   | v2    | [#3](https://github.com/nkaplun/ocarina-coach/issues/3) docs: document fresh-clone setup in README                | [#11](https://github.com/nkaplun/ocarina-coach/pull/11) | [`session-log-v2-issue3.md`](session-log-v2-issue3.md) |

PR #5 also adds the skill itself (v1 and v2). All three PRs closed their issue on merge.

## Screenshots

All in [`screenshots/`](screenshots/):

| Screenshot                                                                                                                               | Shows                                                                        |
| ---------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| [`mcp-connected-kishan.png`](screenshots/mcp-connected-kishan.png)                                                                       | `/mcp` with `playwright` connected from the project's `.mcp.json`, 25 tools  |
| [`issue-9-g4-before.png`](screenshots/issue-9-g4-before.png), [`issue-9-g4-after.png`](screenshots/issue-9-g4-after.png)                 | #9, G4: alert only, then alert plus a "Try A4" link                          |
| [`issue-9-g6-after.png`](screenshots/issue-9-g6-after.png)                                                                               | #9, G6: alert plus a "Try F6" link (no before shot, see `mcp-usage.md`)      |
| [`issue-9-banana-before.png`](screenshots/issue-9-banana-before.png), [`issue-9-banana-after.png`](screenshots/issue-9-banana-after.png) | #9, `banana`: alert only, then alert plus a "Pick a note from the list" link |

## MCP

| Deliverable                     | Where                             |
| ------------------------------- | --------------------------------- |
| MCP config (Playwright, shared) | [`.mcp.json`](../../../.mcp.json) |
| How I set it up and used it     | [`mcp-usage.md`](mcp-usage.md)    |

## Retrospective

[`retrospective.md`](retrospective.md) covers how `/fix-issue` changed my workflow, what the Playwright MCP enabled, and what I'd build next (skill v3, hooks, sub-agents).
