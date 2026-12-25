# Link shortener

A bio page, short links and a private dashboard on one domain.

| Path | What it is |
| --- | --- |
| `/` | Public bio page |
| `/<slug>` | Short link: redirects to a URL or serves an uploaded file |
| `/dashboard` | Links, bio editor and analytics, behind Cloudflare Access |

Built with TanStack Start on Cloudflare Workers. D1 holds the data and R2 holds uploaded files and the avatar.

## Run it locally

```bash
pnpm install
cp .env.example .env
pnpm db:migrate
pnpm dev
```

`pnpm dev` uses a local D1 and R2, and lets you into the dashboard without Cloudflare Access. That bypass is not part of a production build.

## See where clicks come from

Analytics shows the site or app each click came from under "Clicked from", for all links or one. Some apps don't say who they are, and those clicks count as "unknown". To be sure of the source, share a tagged link.

"UTM link" on the Links and Bio pages builds one from a short link or the bio page, with a `utm_source`, picked from a list or typed, and optionally a `utm_medium` and `utm_campaign`. All three are counted in Analytics and none are passed on to the destination. `?from=<name>` is a shorter way to write `utm_source`.

## Environment variables

`.env.example` says what each one is and where to find it.

| Name | Used for |
| --- | --- |
| `ACCESS_TEAM_DOMAIN` | Checking who signed the dashboard's Access token |
| `ACCESS_AUD` | Checking the token was issued for this application |
| `VISITOR_HASH_SECRET` | Counting unique visitors without storing IP addresses |

## Set up production

1. In Cloudflare Zero Trust, create a self-hosted Access application for `hello.firhanram.com` with the path `dashboard`, and a policy that allows only your email.
2. Set the three variables, each with `pnpm exec wrangler secret put <NAME>`.
3. Add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` to the GitHub repository's Actions secrets.
4. Publish a GitHub release. `.github/workflows/deploy.yml` runs the tests, builds, applies the migrations and deploys.

The Worker also verifies the Access token itself, so the dashboard returns 403 until the first two variables are set.

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm test` | Runs the tests against an in-memory D1 and R2 |
| `pnpm typecheck` | Checks types |
| `pnpm check` | Lints and checks formatting |
| `pnpm build` | Builds for production |
| `pnpm db:migrate` | Applies migrations to the local database |
| `pnpm cf-typegen` | Regenerates `worker-configuration.d.ts` after a config change |

## Where things live

- `src/features/<name>`: one folder per feature. `*.server.ts` runs only on the server, `*.functions.ts` holds the server functions, hooks and plain `.ts` files hold the logic, and `.tsx` files hold the interface.
- `src/routes`: routes, which load data and render a feature.
- `src/server`: the Access check and visitor hashing.
- `migrations`: the database schema.
