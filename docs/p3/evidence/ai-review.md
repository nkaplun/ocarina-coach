# AI PR review evidence (#37)

The **AI review** job ([`.github/workflows/ai-review.yml`](../../../.github/workflows/ai-review.yml)) ran on its own pull request, [PR #42](https://github.com/nkaplun/ocarina-coach/pull/42), and posted this comment:

**Bot comment:** <https://github.com/nkaplun/ocarina-coach/pull/42#issuecomment-7748973010> (by `github-actions[bot]`, 2026-12-15)

**Run:** <https://github.com/nkaplun/ocarina-coach/actions/runs/49640898314> (head `afc0110`, conclusion: success)

## Acceptance criteria

| AC | Check | Result |
|---|---|---|
| AC1: an "AI review" job runs `anthropics/claude-code-action` on pull requests and posts a review comment | `gh pr checks 42` lists `AI review pass`; the comment above exists | Pass |
| AC2: the prompt asks for C.L.E.A.R. headings and checks the PR's AI disclosure line | The comment has, in order: `## C.L.E.A.R. review (automated): PR #42`, `**Verdict:**`, `### Context`, `### Logic`, `### Evidence`, `### Architecture`, `### Risk`, `### AI disclosure`. The disclosure section reports **Present** and quotes the line | Pass |
| AC3: one PR with the bot's review comment linked from `docs/p3/README.md` | This page; the README row is added on #38 (see PR #42, "Handoff for Nicholas") | Pending the README row |

## How the run behaved

From the run log:

- `Using provided GITHUB_TOKEN for authentication`: no OIDC exchange, no Claude GitHub App, no `id-token: write`. That is why it could run on the PR that adds the workflow.
- `Checking permissions for actor: kishankumar5` / `Permission level retrieved: write`: the action's write-access check passed.
- Result: `is_error: false`, `num_turns: 4` (cap 30), `permission_denials_count: 0`. Claude needed nothing outside `gh pr view`, `gh pr diff` and `gh pr comment`, plus reads.

## What the bot flagged on PR #42, and what happened

| Item | Bot's point | Outcome |
|---|---|---|
| R1 | The PR body promises `docs/p3/evidence/ai-review.md`, which wasn't in the PR yet | Added by this commit |
| R2 | The disclosure line says "Line-by-line review pending" | Kishan's human review; he updates the line |
| S1 | Every push adds a new comment; try `gh pr comment --edit-last` | Follow-up. With `GITHUB_TOKEN` the comment author is `github-actions[bot]`, so `--edit-last` needs testing first |
| S2 | `Bash(gh pr comment:*)` allows any flags, such as `--body-file <runner file>` | **Fixed** in `d5a1a9d` (Nicholas): the allow rule is now `gh pr comment <this PR> --body-file -`, stdin only. The review run on that commit still posted its comment, so the tighter rule works |
| S3 | The review reads the PR's own `CLAUDE.md` and `docs/PRD.md`, which a PR could edit to steer it | Follow-up. Advisory only, and both authors have write access |
| Context | "I couldn't read issue #37" | Expected: `gh issue view` is not in the allow list. Adding `Bash(gh issue view:*)` is a possible follow-up |

## Re-check it

```bash
gh pr checks 42
gh api repos/nkaplun/ocarina-coach/issues/comments/7748973010 --jq .body | grep -E '^(##|\*\*Verdict)'
gh run view 49640898314 --log | grep -E 'Using provided GITHUB_TOKEN|"num_turns"|"permission_denials_count"'
```

Pushing this commit runs the review again (`synchronize`), so PR #42 gets a second bot comment. The link above stays the AC3 evidence.
