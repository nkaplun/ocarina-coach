# HW5: Custom Skill + MCP Integration

| Deliverable | Where |
|---|---|
| **Custom skill** (v2, live) | [`.claude/skills/add-feature/SKILL.md`](../../.claude/skills/add-feature/SKILL.md) |
| Skill v1 | [`.claude/skills/add-feature/history/SKILL.v1.md`](../../.claude/skills/add-feature/history/SKILL.v1.md) (also commit `cfc1807`) |
| Skill in the live command menu | [`screenshots/skill-menu.png`](screenshots/skill-menu.png) |
| v1 → v2: what changed and why | [`skill-iteration.md`](skill-iteration.md) |
| Skill run 1 (v1, F3 AC2) | [`logs/task1-v1-f3-ac2.md`](logs/task1-v1-f3-ac2.md) |
| Skill run 2 (v2, F3 AC4) | [`logs/task2-v2-f3-ac4.md`](logs/task2-v2-f3-ac4.md), plan at [`../plans/f3-ac4.md`](../plans/f3-ac4.md) |
| **MCP config** | [`.mcp.json`](../../.mcp.json) (Playwright) |
| MCP server connected (`/mcp`) | [`screenshots/mcp-connected.png`](screenshots/mcp-connected.png) |
| MCP setup + what it enables | [`mcp-setup.md`](mcp-setup.md) |
| MCP demo log | [`logs/mcp-demo-f1-browser-check.md`](logs/mcp-demo-f1-browser-check.md) |
| MCP demo report + screenshots | [`mcp-demo-report.md`](mcp-demo-report.md), [`screenshots/`](screenshots/) |
| **Retrospective** | [`retrospective.md`](retrospective.md) |

## Commits

```
cfc1807  feat(skill): add /add-feature skill v1
217f63c  test(F3): AC2 quiet sound is ignored by the volume gate [red]      <- run 1 (v1)
34052e7  feat(F3): AC2 quiet sound is ignored by the volume gate [green]
5e015c2  Merge feature/f3-ac2
d26b0ac  feat(skill): /add-feature v2 after first real run
a2dd4cb  docs(plan): F3 AC4 hold note in tune for 0.5 s to count a hit      <- run 2 (v2)
2c4cb4a  test(F3): AC4 note counts as hit only after 0.5 s held in tune [red]
623533a  feat(F3): AC4 note counts as hit only after 0.5 s held in tune [green]
c4206ef  refactor(F3): drop non-null assertion in hold timer
2c68478  Merge feature/f3-ac4
```

Session logs are Markdown renderings of `claude -p --output-format stream-json` output. Tool results are trimmed to 40 lines.
