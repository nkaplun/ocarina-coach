# Deploying Ocarina Coach

Ocarina Coach is hosted on Vercel. Production: **https://ocarina-coach-ashen.vercel.app**

Set up by hand in the Vercel dashboard for issue #14 (S1-3). Nothing in this repo configures Vercel; there is no `vercel.json`.

## How deploys work

Vercel's GitHub integration watches `nkaplun/ocarina-coach`:

| Event                            | What Vercel does                                                                                  |
| -------------------------------- | ------------------------------------------------------------------------------------------------- |
| Push to a branch with an open PR | Builds a **preview** deployment and comments its URL on the PR. Each preview has its own address. |
| Merge (or push) to `main`        | Builds and promotes a **production** deployment at the URL above.                                 |

A failed build shows as a failing "Vercel" check on the PR or commit. Production keeps serving the last good build.

## Project settings

| Setting               | Value                                       | Why                                                                      |
| --------------------- | ------------------------------------------- | ------------------------------------------------------------------------ |
| Framework preset      | Next.js                                     | Detected on import                                                       |
| Install Command       | `npm install --legacy-peer-deps` (override) | Temporary, see below                                                     |
| Vercel Authentication | Off                                         | Previews are public, so reviewers can open them without a Vercel account |

### Environment variables

Set in Vercel → Project → Settings → Environment Variables, for **Production** and **Preview**. Values live only in Vercel and in each developer's local `.env`; they are never committed. Names (no values) are listed in `.env.example`, added by #22.

| Name                 | What it is                              |
| -------------------- | --------------------------------------- |
| `DATABASE_URL`       | Postgres connection string              |
| `AUTH_SECRET`        | Auth.js key for signing session cookies |
| `AUTH_GITHUB_ID`     | GitHub OAuth app client ID              |
| `AUTH_GITHUB_SECRET` | GitHub OAuth app client secret          |

Changing a variable does not redeploy. Redeploy from the Vercel dashboard for the change to take effect.

### GitHub OAuth app

The OAuth app's callback URL is the production one:

```text
https://ocarina-coach-ashen.vercel.app/api/auth/callback/github
```

## Temporary install override (remove after #21)

Plain `npm install` fails with ERESOLVE: `@testing-library/jest-dom` 8 declares a peer range of `vitest >=5 <6`, and the project uses vitest 4 (#21). The Install Command override adds `--legacy-peer-deps` so Vercel can install.

**When #21 is merged,** clear the Install Command override in Vercel (Settings → Build and Deployment) so Vercel goes back to its default install, then confirm the next preview build passes.

## Known gap: GitHub sign-in on previews

GitHub sign-in only works on production. A GitHub OAuth app accepts one callback URL, and every preview has its own address, so GitHub rejects the redirect from a preview with a `redirect_uri` error.

On a preview, everything that doesn't need sign-in works (for example `/chart`). Check sign-in flows locally or on production after merge. Fixing this (for example a second OAuth app for previews, or Auth.js's redirect proxy) is out of scope for Sprint 1.
