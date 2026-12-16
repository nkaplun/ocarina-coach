# #18 evidence: Gitleaks pre-commit hook blocks a secret

Hook: [`.githooks/pre-commit`](../../../.githooks/pre-commit), Gitleaks 8.30.1. Run on 2026-12-15 in a throwaway repo with the hook turned on (`git config core.hooksPath .githooks`), so the fake key never touched this repository.

## AC1: a staged secret blocks the commit

The staged file `leak.ts` held a fake GitHub token: `ghp_` plus 36 random characters, generated for the test and never valid. `--redact` keeps the value out of the output.

```text
$ git add leak.ts && git commit -m "add config"
Finding:     ...nst GITHUB_TOKEN = "REDACTED";
Secret:      REDACTED
RuleID:      github-pat
Entropy:     4.884184
File:        leak.ts
Line:        1
Fingerprint: leak.ts:github-pat:1

8:28PM INF 0 commits scanned.
8:28PM INF scanned ~72 bytes (72 bytes) in 31.5ms
8:28PM WRN leaks found: 1

pre-commit: Gitleaks found a secret in the staged changes. Commit blocked.
Remove it (and rotate it if it is real), then commit again.
exit=1
```

No commit was created.

## Clean changes still commit

With `leak.ts` changed to `export const answer = 42;`:

```text
$ git add leak.ts && git commit -m "clean file"
8:28PM INF scanned ~26 bytes (26 bytes) in 17.6ms
8:28PM INF no leaks found
```

## Gitleaks missing: the commit is blocked with install steps

The hook fails closed, so a teammate without Gitleaks can't skip the check by accident.

```text
$ PATH=/usr/bin:/bin git commit -m "no gitleaks"
pre-commit: gitleaks is not installed, so this commit was blocked.
  macOS: brew install gitleaks
  Other: https://github.com/gitleaks/gitleaks#installing
exit=1
```

## In this repo

The commits in PR for #18 were made with the hook on, so Gitleaks scanned each one's staged changes first.

This is text instead of a screenshot, the same as [issue-16-worktree-list.md](issue-16-worktree-list.md): it can be searched and copied, and it shows no personal paths.
