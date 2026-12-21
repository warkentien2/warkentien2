# Publish and operate

## Publishing source

GitHub Pages must use **GitHub Actions** to publish the assembled `dist/` artifact. `master` contains application source, not a ready-to-serve website. The custom domain is `warkentien2.com`, with HTTPS enabled; GoDaddy manages DNS and does not need to run the application. The old `gh-pages` branch is retained as a rollback source.

## Live revenue sample

The public site bundles the private React/D3 package and its stylesheet at build time. Both language routes must export the standalone chart and pass interactive browser checks. The portfolio workspace pins the exact package version and the root npm lockfile pins its registry archive. Only the maintainer's scope resolves through GitHub Packages.

### Developer authentication and startup

Create an expiring GitHub classic PAT with `read:packages` on an account with read access to the package. In your terminal, run the login below, enter your personal GitHub username, and enter the PAT at the hidden password prompt. npm saves the registry-specific credential in your per-user configuration. Keep it outside the repository.

```sh
npm login --scope=@warkentien2 --auth-type=legacy --registry=https://npm.pkg.github.com/
```

From the portfolio root on Node 22.13+:

```sh
npm ci
npm run dev
```

For release verification run `npx playwright install chromium`, `npm run check` and `npm run preview:built`. A 401, 403 or 404 for the private package requires checking the token, the account's package access and the existence of the pinned release.

### Publishing and upgrading

1. In the private scroll-chart checkout, increment its root package version and review the release via PR to main. Its main workflow builds and tests the packed consumer, publishes with restricted access and checks downloaded bytes and private visibility.
2. For a local publication, use the library's pinned Node and pnpm, run `pnpm install --frozen-lockfile` and `pnpm exec playwright install chromium`. Follow its README to enter an expiring classic `write:packages` PAT at a hidden shell prompt and run `pnpm publish:lib`. Keep the publisher credential separate from install credentials.
3. After publication, use `npm install -w @portfolio/web --save-exact @warkentien2/scroll-chart@VERSION` with the actual release number. Review the workspace manifest and root lockfile, including registry URL and integrity. Commit only metadata and consumer changes. Run a clean `npm ci` and `npm run check` on the reviewed revision before merging.
4. To roll back an upgrade, restore the last verified package pin and matching lockfile in a reviewed revert, validate, then redeploy master through Pages. Keep released package versions available.

### Trusted builds and credential rotation

Restrict the `chart-package` environment to selected branches and tags with exactly one branch rule, `master`. Give that environment a separate, expiring classic token with only `read:packages`. Enter it at the hidden prompt:

```sh
gh secret set CHART_PACKAGES_READ --env chart-package --repo warkentien2/warkentien2
```

Public PRs receive a dependency-metadata check. Review all code before using a trusted machine to run the full suite for the exact PR commit. The full chart build needs a private package and is mandatory before publishing. Keep the public repository out of the private package's Manage Actions access list. The trusted master jobs disable shared npm caching and install locked packages with lifecycle scripts disabled while the token is available. They rebuild dependencies afterwards.

After merging, dispatch `npm run deploy:production`, monitor both Pages jobs, confirm the deployed SHA and verify both live language routes in a fresh session. To rotate a local reader, repeat npm login and verify `npm ci`. For CI, replace the environment secret, validate on master, then revoke the old token. For a publisher, verify a matching existing release with the replacement before revocation.

## If the domain shows README text and /projects or /2026 return 404

On October 24, 2026, Pages was found configured as **Deploy from a branch → master → /(root)**. GitHub's branch/Jekyll build rendered README.md because the source branch has no root index.html. It also did not run either app build, so neither expected route was published. Adding a CNAME file or redirects cannot fix this build-source mismatch.

1. Open [repository Settings → Pages](https://github.com/warkentien2/warkentien2/settings/pages).
2. Under **Build and deployment → Source**, select **GitHub Actions**. Do not select `master` under **Deploy from a branch**. Keep the custom domain and HTTPS settings.
3. Open [Deploy static portfolio](https://github.com/warkentien2/warkentien2/actions/workflows/deploy.yml), select **Run workflow**, choose **master**, and run it. Changing the Pages source alone does not run this manual workflow.
4. Wait for the **Deploy static portfolio** run's build and deploy jobs to succeed. A green **Validate** check or **pages build and deployment** Jekyll run is not this deployment.
5. Verify `/`, `/2019/`, `/projects/`, `/me/`, `/2026/` forwarding, and an `/en/work/` refresh on the actual domain. If a browser still shows an old response, use a private window or disable cache before diagnosing another code issue.

The deployment workflow checks that Pages uses the Actions publishing source before building. Only `dist/` is uploaded; never select the repository source root for publication.

For CLI verification, `gh api repos/warkentien2/warkentien2/pages --jq .build_type` must return `workflow`, not `legacy`. An authorized operator can set the source with `gh api --method PUT repos/warkentien2/warkentien2/pages -f build_type=workflow`, then dispatch `gh workflow run deploy.yml --repo warkentien2/warkentien2 --ref master`. These commands change the live publishing configuration and start a deployment; use them when publishing is requested.

## Review locally

Run `npm ci`, `npx playwright install chromium`, and `npm run check`. For final manual review, `npm run preview` builds the current source and serves only assembled `dist/` at `http://127.0.0.1:4173/`. This is the same artifact layout published by the deployment workflow. After an existing successful build/check, `npm run preview:built` can serve that output without another build; it does not incorporate subsequent edits.

While editing, `npm run dev` provides hot reload at `http://127.0.0.1:3000/` with the same public paths. Open the **Current portfolio** address printed after **Portfolio development ready** and use **Dev pages** for the other local pages. Raw Next/Vite app commands are isolated debugging surfaces, not publishing previews. `npm run test:dev` compares the resulting URLs, headings and locales with assembled output, including the archive's return-to-current link and missing-page responses.

Inspect the modern English root, Portuguese `/pt-BR/`, localized detail pages, the preserved `/2019/` archive, and `/projects/`. Refresh a deep link and verify scripts/styles load from `/_next/`. Verify `/me` and `/me/` reach home, old `/2026/` URLs reach their corresponding pages, and unknown paths return 404. Browser automation covers desktop/mobile viewport and axe checks, static redirects with JavaScript disabled, archive smoke tests, and all 27 motion studies. Real-device and assistive-technology review remains part of final design review.

## Root cutover and archive preservation

The owner-authorized artifact serves the modern portfolio directly at `/` in English. The original homepage is preserved at `/2019/` with a visible archive banner and its 2019 footer date. `/projects/` and every existing banner/study asset keep their URLs; the gallery is unlisted and noindex, with no public navigation links. Existing `/me/` application links and `/2026/` bookmarks use static compatibility documents. Those documents provide client-side replacement, no-JavaScript meta refresh and a fallback link; they are not server-side HTTP redirects. There is no new access control or tracking.

Publishing remains a separate authorized action. This route cutover needs no subdomain or DNS changes.

## Deployment commands and staging

Pushes to `master` automatically run **Validate**, which builds and tests but does not publish. There is currently no separate staging destination. `/2026/` now forwards old bookmarks; it is not a staging environment.

With [GitHub CLI](https://cli.github.com/) installed and authenticated (`gh auth login`), use:

```sh
npm run deploy:production  # dispatch Deploy static portfolio on remote master
npm run deploy:status      # list the five latest deployment runs on master
```

`npm run deploy` is a convenience alias for `deploy:production`. It uses [`gh workflow run`](https://cli.github.com/manual/gh_workflow_run) with an explicit repository and `--ref master`. It queues the existing workflow, which builds, tests, and uploads only `dist/` before publishing. The command's success means the dispatch was accepted; use the status command or [Actions](https://github.com/warkentien2/warkentien2/actions/workflows/deploy.yml) to confirm the deployment succeeds.

The remote `master` branch supplies the code. The command does not commit, push, merge, publish local files, or change Pages/DNS settings. Unmerged PRs and local edits are not included. This publishes the entire assembled site at `warkentien2.com`, including the modern root and localized routes, `/2019/`, preserved `/projects/`, and compatibility redirects.

For automatic staging, first configure a separate static hosting project or repository with its own URL. It must serve the assembled artifact at its domain root, retaining `/2019/`, `/projects/`, and compatibility routes. A master-triggered workflow can then validate and publish `dist/` to that destination while production stays manual. Simply adding a GitHub environment named `staging`, or adding a push trigger to `deploy.yml`, would not create a separate hosted site; the latter would automatically update production.

## Manual publishing: GitHub Actions

1. Review and merge the intended changes to `master`, and save the current deployment revision as a rollback reference. Confirm the root cutover and archive preservation against the release scope.
2. In repository Settings → Pages, select **GitHub Actions** as the publishing source. Retain custom domain `warkentien2.com` and HTTPS.
3. Run `npm run deploy:production`, or **Deploy static portfolio** from Actions on **master**. It builds and tests before uploading only `dist/` and deploying through the `github-pages` environment. Restrict that environment to `master` if desired. The workflow itself refuses builds from other refs.
4. Verify the modern root and localized deep links, `/2019/`, `/projects/`, `/me/` and `/2026/` forwarding on the custom domain. Check network failures and HTTPS.

The workflow is intentionally `workflow_dispatch` only. PR validation and merges do not publish. Once ready for continuous delivery, add a push-to-master trigger in a reviewed change. The deployment permissions use the built-in GitHub token/OIDC; no hosting credential or domain secret belongs in application code.

## Keep branch publishing instead

Build and validate locally or in CI, then publish **the contents of `dist/`** to the root of `gh-pages` using your chosen artifact-publishing tool. Keep CNAME and `.nojekyll`. Never publish the repository root. `npm run deploy` triggers the Actions workflow; it does not push a `gh-pages` branch. Do not mix branch publication with Actions deployment without choosing the Pages source first.

## GoDaddy DNS

Existing DNS can remain if it already resolves correctly. For a new setup, configure/verify the custom domain in GitHub first, then configure the authoritative DNS at GoDaddy. Use the current addresses from [GitHub's custom-domain instructions](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site), rather than copying a potentially stale address list from this repo. Point `www` by CNAME to `warkentien2.github.io`; use GitHub's documented apex A/AAAA records for `@`. Preserve mail and other unrelated records. Enable HTTPS after certificate issuance.

The artifact includes `CNAME` for branch-hosting compatibility. With Actions publishing, the Pages custom-domain setting is authoritative; the artifact's CNAME does not configure DNS or the domain setting. See [GitHub's documentation](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).

## Other static hosts and rollback

Upload `dist/` to any static web host, enable directory index serving, and configure `404.html` as the error document. No Node process or SPA rewrite is needed. On GoDaddy hosting, confirm those capabilities for the specific hosting product before selecting it.

For Actions rollback, revert the relevant source change on `master`, review it, and dispatch a fresh deployment. To return immediately to the old site, switch Pages back to the untouched `gh-pages` branch. If that branch has subsequently been overwritten, restore the saved deployment commit through a reviewed rollback. DNS need not change when rolling back within GitHub Pages.
