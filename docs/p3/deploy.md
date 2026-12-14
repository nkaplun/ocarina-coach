# Deploying Ocarina Coach

Ocarina Coach is hosted on Vercel. Production: **https://ocarina-coach-ashen.vercel.app**

Set up by hand in the Vercel dashboard for issue #14 (S1-3). Nothing in this repo configures Vercel; there is no `vercel.json`.

## How deploys work

Vercel's GitHub integration watches `nkaplun/ocarina-coach`:

| Event                            | What Vercel does                                                                                  |
| -------------------------------- | ------------------------------------------------------------------------------------------------- |
| Push to any branch other than `main` | Builds a **preview** deployment. If the branch has an open PR, Vercel comments the preview URL on it. Each preview has its own address. |
| Merge (or push) to `main`        | Builds and promotes a **production** deployment at the URL above.                                 |

A failed build shows as a failing "Vercel" check on the PR or commit. Production keeps serving the last good build.

## Project settings

| Setting               | Value                                       | Why                                                                      |
| --------------------- | ------------------------------------------- | ------------------------------------------------------------------------ |
| Framework preset      | Next.js                                     | Detected on import                                                       |
| Install Command       | Default (no override)                       | The `--legacy-peer-deps` override was removed after #21 merged (PR #28)  |
| Vercel Authentication | Off                                         | Previews are public, so reviewers can open them without a Vercel account |

### Environment variables

Set in Vercel → Project → Settings → Environment Variables, for **Production** and **Preview**. Values live only in Vercel and in each developer's local `.env`; they are never committed. Names (no values) are listed in `.env.example`, added by #22.

| Name                 | What it is                              |
| -------------------- | --------------------------------------- |
| `DATABASE_URL`       | Postgres connection string              |
| `AUTH_SECRET`        | Auth.js secret for CSRF and OAuth state cookies. Generate with `npx auth secret` or `openssl rand -base64 32`; use a different value for Production and Preview |
| `AUTH_GITHUB_ID`     | GitHub OAuth app client ID              |
| `AUTH_GITHUB_SECRET` | GitHub OAuth app client secret          |

**Why Preview needs `DATABASE_URL` too:** `src/lib/db/client.ts` (#22) creates the Prisma client when it is imported and throws if `DATABASE_URL` is unset, and `src/auth.ts` (#23) imports it. So `next build` fails in any environment without it. Don't remove it from Preview.

**Which database each environment uses:** Production and Preview point at the **same** Neon database. This is a known trade-off for a class project: preview builds run unreviewed server code against production data, and a PR that adds a migration can't be tested on its preview without migrating production first. Sign-in doesn't work on previews (see below), which limits what a preview can write. A separate Neon branch for Preview is the follow-up if the app outlives the course.

**`AUTH_TRUST_HOST`** is not set, on purpose. On Vercel, Auth.js trusts the host because Vercel sets `VERCEL=1`. Anywhere else that runs a production build (`next build && next start` locally, or CI end-to-end tests), add `AUTH_TRUST_HOST=true` to the environment, or every auth call fails with `UntrustedHost`.

Changing a variable does not redeploy. Redeploy from the Vercel dashboard for the change to take effect.

### GitHub OAuth app

The OAuth app's callback URL is the production one:

```text
https://ocarina-coach-ashen.vercel.app/api/auth/callback/github
```

## Database migrations

Nothing runs migrations automatically: the build is `next build`, and `postinstall` only runs `prisma generate`.

- **Who:** Nicholas.
- **When:** before merging a PR that adds a migration. Migrations must be additive (new tables or nullable columns), so the code already in production keeps working against the migrated database.
- **Against:** the `DATABASE_URL` in the developer's local `.env`, which is the same Neon database Production uses (see above).
- **Commands:** `npx prisma migrate deploy`, then `npx prisma migrate status` (expect "Database schema is up to date").
- **Pooled vs direct:** `DATABASE_URL` is Neon's pooled (`-pooler`) string. The init migration applied cleanly through it. If a migration ever hangs on a lock, rerun it with Neon's direct string (the same address without `-pooler`).
- Never edit an applied migration (`20261211000000_init` is applied). Add a new one.

## Recreate from scratch

1. Vercel → Add New → Project → import `nkaplun/ocarina-coach`. Framework preset Next.js, Production Branch `main`, default Install Command.
2. Add the 4 environment variables above for Production and Preview.
3. Settings → Deployment Protection → Vercel Authentication **off**.
4. GitHub → Settings → Developer settings → OAuth Apps → new app: Homepage URL = the production URL, callback URL = `<production URL>/api/auth/callback/github` (plus `http://localhost:3000/api/auth/callback/github` for local development).
5. Create a Neon project, put its pooled connection string in `DATABASE_URL`, and run the migration commands above once.
6. Access: the Vercel project is on Nicholas's Hobby account, which can't add team members. Preview links on PRs are public, so Kishan doesn't need access.

## Known gap: GitHub sign-in on previews

GitHub sign-in only works on production. A GitHub OAuth app accepts one callback URL, and every preview has its own address, so GitHub rejects the redirect from a preview with a `redirect_uri` error.

On a preview, everything that doesn't need sign-in works (for example `/chart`). Check sign-in flows locally or on production after merge. Fixing this (for example a second OAuth app for previews, or Auth.js's redirect proxy) is out of scope for Sprint 1.
