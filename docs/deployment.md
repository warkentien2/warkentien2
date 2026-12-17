# Publish and operate

## Publishing source

GitHub Pages must use **GitHub Actions** to publish the assembled `dist/` artifact. `master` contains application source, not a ready-to-serve website. The custom domain is `warkentien2.com`, with HTTPS enabled; GoDaddy manages DNS and does not need to run the application. The old `gh-pages` branch is retained as a rollback source.

## Live revenue sample

The public workspace and PR validation need only `npm ci`. They provide the same synthetic figures, year selector and accessible table. The trusted Pages build also installs the version pinned in [deploy.yml](../.github/workflows/deploy.yml) using GitHub Packages. Next.js chooses the corresponding TypeScript paths at build time. The release fails if the live component is missing. Site visitors never sign in or contact the package registry.

### One-time setup before deploying

1. Confirm `@warkentien2/scroll-chart@0.1.0` has been published privately to GitHub Packages. Keep the public portfolio out of the package's **Manage Actions access** list. [GitHub warns that forks can inherit package access](https://docs.github.com/en/packages/learn-github-packages/configuring-a-packages-access-control-and-visibility#ensuring-workflow-access-to-your-package).
2. In [Settings → Environments](https://github.com/warkentien2/warkentien2/settings/environments), create `chart-package`. Under **Deployment branches and tags**, select **Selected branches and tags** and add only the branch `master`.
3. Add an environment secret named `CHART_PACKAGES_READ`. Use a classic GitHub token with only `read:packages` from an account that can read the package. Limit its lifetime and replace it before expiry. Keep the value out of source, chat, PRs and repository-wide secrets.
4. After review and merge, run the existing manual Pages workflow on `master`. Only the installation step receives the token. It disables lifecycle scripts and uses a temporary npm cache. Validate the live sample on both localized pages after release.

The private registry protects the source distribution and the install. Any visitor can inspect the compiled JavaScript and CSS sent to their browser. Keep credentials and sensitive data out of the client.

### Local verification

After `npm ci`, install the matching archive privately supplied by its maintainer from the repository root. Alternatively, use the scoped registry after authenticating locally with [GitHub Packages](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-npm-registry). Restart the dev server after changing the installed package.

```sh
npm install -w @portfolio/web --no-save --ignore-scripts --no-audit /absolute/path/to/warkentien2-scroll-chart-0.1.0.tgz
PORTFOLIO_REQUIRE_CHART=1 npm run check
npm run evidence:ux -- --name revenue --grep @revenue
```

The package stays in ignored dependencies. Keep the archive outside the repository. Running `npm ci` again restores the public build. For a new release, change the exact package version in the deployment workflow and verify the same archive locally.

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
