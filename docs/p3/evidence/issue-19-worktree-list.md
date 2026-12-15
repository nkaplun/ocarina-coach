# Worktree evidence for #19

#19 (F3 live practice page) is built in its own git worktree, in parallel with #16 (Nicholas, `../ocarina-coach-16`, see `issue-16-worktree-list.md` on that branch). The main folder stays on `main`.

Setup (2026-12-13):

```
git worktree add ../ocarina-coach-19 -b feat/19-practice-page main
```

Output of `git worktree list` at the time (parent folder shown as `<projects>`):

```
<projects>/ocarina-coach     eff116b [main]
<projects>/ocarina-coach-19  eff116b [feat/19-practice-page]
```
