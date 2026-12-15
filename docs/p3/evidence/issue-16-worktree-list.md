# Worktree evidence for #16

Two features built in parallel: #16 in its own git worktree while the main folder stayed on `feat/15-claude-hooks` (and Kishan builds #19 on his machine).

Setup (2026-12-11):

```
git worktree add ../ocarina-coach-16 -b feat/16-save-results origin/feat/13-signin-roles
```

Output of `git worktree list` at the time (parent folder shown as `<projects>`):

```
<projects>/ocarina-coach     587390a [feat/15-claude-hooks]
<projects>/ocarina-coach-16  35eb7c8 [feat/16-save-results]
```
