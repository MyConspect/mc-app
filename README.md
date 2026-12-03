# MyConspect

Browse-only study handbook. Conspect markdown lives in `resources/en` and `resources/ru` (same basenames — see `.cursor/rules/locale-sync.mdc`) and is turned into static pages at build time. Edit notes in the separate **[mc-content](https://github.com/MyConspect/mc-content)** repo (or a local `resources/` tree). This app repo gitignores `resources/`; Vercel and CI shallow-clone mc-content at build time (`scripts/ensure-resources.ts`).

Live site: [https://myconspect.vercel.app](https://myconspect.vercel.app).

Useful study links: [roadmap.sh](https://roadmap.sh/), [StackBlitz](https://stackblitz.com/), [GitNation](https://portal.gitnation.org/). Extra intro notes from the old Core README are in `resources/en/0_intro.md`.

## Routes

- `/` — Conspect home (same content as `/conspect`)
- `/conspect`, `/interviews` — section hubs
- `/conspect/frontend`, … — track and topic trails (no `/en` URL prefix)
- `/en/:path*` and `/ru/:path*` — temporary redirects to the locale-less path

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run build
npm start
```

## E2E (sidebar)

Cypress checks real sidebar clicks (cluster open/close, hash, scroll). Production server on port 3456:

```bash
npm run build
npm run test:e2e
```

Interactive:

```bash
npm run build
npm run start:e2e
npm run cypress:open
```

## Content

Topic files are `resources/en/*_*.md` and `resources/ru/*_*.md` (same basenames). The public catalog is `lib/catalog`. Files not listed there (personal notes, link hubs) are not published. Locale sync rules: `.cursor/rules/locale-sync.mdc`.

How to split: **track** → optional **subject** (HTML, CSS, JavaScript, React, …) → **cluster** (Core / Browser / Additional, or subject-specific names) → **topic** (one markdown file / one page) → **concept** (one `<details>` accordion). Rules and examples: `/instructions`.

Set `NEXT_PUBLIC_SITE_URL` (no trailing slash) for absolute sitemap and robots URLs in production. On Vercel, production URL is inferred when that env is unset.

## CI/CD

### Study notes on deploy (mc-app + [mc-content](https://github.com/MyConspect/mc-content))

Notes live in **mc-content** (`en/` + `ru/` at repo root, or the same under `resources/`). **GitHub Actions** uses the canonical URL `https://github.com/MyConspect/mc-content.git` (or SSH when a deploy key is configured). Set **one** auth method on **MyConspect/mc-app**:

| Secret / variable       | Required | Purpose                                                                                                   |
| ----------------------- | -------- | --------------------------------------------------------------------------------------------------------- |
| `MC_CONTENT_DEPLOY_KEY` | Optional | Read-only deploy key (SSH) if your org allows deploy keys on **mc-content**; otherwise use the PAT below. |
| `RESOURCES_GIT_TOKEN`   | Fallback | PAT with **Contents: read** on `mc-content` (HTTPS).                                                      |
| `RESOURCES_GIT_REF`     | No       | Branch or tag (default `main`). Optional repo secret.                                                     |

On [Vercel](https://vercel.com/docs/projects/environment-variables) (Production + Preview), set `RESOURCES_GIT_URL`, and `RESOURCES_GIT_TOKEN` if the notes repo is private:

| Variable              | Required | Purpose                                                              |
| --------------------- | -------- | -------------------------------------------------------------------- |
| `RESOURCES_GIT_URL`   | Yes      | HTTPS clone URL, e.g. `https://github.com/MyConspect/mc-content.git` |
| `RESOURCES_GIT_TOKEN` | No       | PAT with repo read access                                            |
| `RESOURCES_GIT_REF`   | No       | Branch or tag (default `main`)                                       |

For **GitHub Actions production deploy** (`.github/workflows/ci.yml` `deploy` job on `main`), also add [repository secrets](https://docs.github.com/en/actions/security-for-github-actions/security-guides/using-secrets-in-github-actions):

| Secret              | Required | Purpose                                                                      |
| ------------------- | -------- | ---------------------------------------------------------------------------- |
| `VERCEL_TOKEN`      | Yes      | [Vercel account token](https://vercel.com/account/tokens) with deploy access |
| `VERCEL_ORG_ID`     | Yes      | Team ID — **myconspect** uses `team_rQid9ofaphV3xSDDgz4HNRBa`                |
| `VERCEL_PROJECT_ID` | Yes      | Project ID — **myconspect** uses `prj_l3xAcgdWkUfVoouKCs0zd1ZLNARW`          |

`VERCEL_ORG_ID` and `VERCEL_PROJECT_ID` are already configured on **MyConspect/mc-app**. Create **`VERCEL_TOKEN`** at [vercel.com/account/tokens](https://vercel.com/account/tokens), then:

```bash
gh secret set VERCEL_TOKEN --repo MyConspect/mc-app
```

After `check` passes on a push to `main`, the workflow runs `vercel build --prod` and `vercel deploy --prebuilt --prod --archive=tgz`. The **`--archive=tgz`** flag is required on Hobby: a plain prebuilt upload ships thousands of traced files (~3.6GB for this app) and hits Vercel’s **`api-upload-free`** limit (5000 files / 24h). This works even when the Vercel **Git** integration is mislinked after an org transfer. Once Git deploys reliably again, you can remove the `deploy` job to avoid duplicate production builds.

`prebuild` / `predev` run `tsx scripts/ensure-resources.ts`: if `resources/en/` already has markdown (your machine), nothing is downloaded; otherwise the script shallow-clones the notes repo.

### Content-only updates (mc-content without mc-app code changes)

1. Push to **[mc-content](https://github.com/MyConspect/mc-content)** `main` (or the branch in `RESOURCES_GIT_REF`).
2. Redeploy **mc-app** (push an empty commit, merge to `main`, or redeploy in Vercel). CI resolves the notes commit SHA and caches `resources/` + `public/search-index/` under that SHA.
3. **Prebuild is incremental:** only tracks whose markdown files changed get a new `public/search-index/<locale>/<track>.json`. Unchanged tracks are reused. `ensure-resources` skips re-cloning when the cached tree already matches `CONTENT_REVISION`. Sidebar outline audit skips when nothing changed.

`next build` still compiles every static route — that is required for the current static handbook. Parser output per page is cached in-process by file mtime during the build.

Force a full regen (local or CI): `FULL_CONTENT_BUILD=1 npm run build`.

GitHub Actions:

- `.github/workflows/ci.yml` — `npm ci`, lint, tests, `check-order`, production build, Cypress sidebar E2E on push and PRs to `main` / `dev`; on **push to `main`**, deploys production to Vercel after `check` (needs `VERCEL_*` secrets below)
- `.github/workflows/check-conspect.yml` — scheduled source URL audit (same secrets)

Production and preview deploys run automatically through the [Vercel GitHub integration](https://vercel.com/docs/git/vercel-for-github): push to **`MyConspect/mc-app`** `main` ships production; pull requests get preview URLs. Install the [Vercel GitHub App](https://github.com/apps/vercel) on the **MyConspect** org with access to **mc-app** if the project is not already connected.

### Production not updating after pushes to `main`

**Symptom:** GitHub Actions on `main` run, but the [Vercel project](https://vercel.com/docs/projects/overview) (**myconspect**) shows no new deployments and production stays on an old commit.

**Root cause (stale Git link after repo move):** `mc-app` lives under **`MyConspect/mc-app`**, but Vercel can still be linked to the pre-transfer owner (`radomir-radionov/mc-app`). The stored `link.org` in project settings may not match the org that receives pushes. Webhooks from **MyConspect** then never start a build, even though `productionBranch` is still `main` and CI on GitHub succeeds.

**Fix (Git integration):**

1. Vercel → **myconspect** → **Settings → Git** — connected repository must be **`MyConspect/mc-app`**, production branch **`main`** (disconnect and reconnect if the owner is wrong).
2. GitHub → **MyConspect** org → **GitHub Apps** → **Vercel** — grant access to **mc-app**.
3. Redeploy latest **`main`** once (Deployments → Redeploy, or an empty push).

**Fix (auto deploy today):** merge the `deploy` job on `main` and set **`VERCEL_TOKEN`** (see above). Production ships from GitHub Actions after `check` passes; Cypress failures on `main` do not block deploy. Deploy must use **`vercel deploy --prebuilt --prod --archive=tgz`** (already in `ci.yml` on `dev`).

**If deploy logs show `api-upload-free`:** stop retrying `vercel deploy --prebuilt --prod` without `--archive=tgz`; wait until the 24h window resets, then redeploy with `--archive=tgz` or re-run the **`deploy`** job on `main`.
