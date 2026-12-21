# Philip Warkentien II — portfolio

A static portfolio with two independent React generations. The new portfolio foundation uses **Next.js, React, and TypeScript**; the 2019 portfolio retains React 16, GSAP, and its original content. No database, login, API, or production Node.js server is required.

The modern portfolio uses an editorial tile grid, four interchangeable palettes, localized engineering case studies, and original interactive demonstrations. English and Brazilian Portuguese share the same typed content structure. See [customizing the UI](../docs/portfolio-ui.md) for tokens, tiles, themes, assets, and motion. Deployment remains manual; merging a UI PR does not publish it.

## Develop

First complete the [one-time GitHub Packages login](../docs/deployment.md#live-revenue-sample). Use Node.js 22.13+ (Node 22 is pinned for CI) and npm. With nvm: `nvm install && nvm use`.

```sh
npm ci
pnpm start           # all local apps at http://127.0.0.1:4174/
# npm start works too; pnpm is only a command runner, npm owns the lockfile.
npm run dev          # modern home + archive, http://localhost:3000/
npm run dev:web      # raw Next.js only, no legacy app or résumé editor
npm run dev:legacy   # old portfolio alone, http://127.0.0.1:5173/
```

Run these commands from the repository root. `npm run dev` starts the modern app and archive behind a loopback gateway at port 3000. Wait for **Portfolio development ready** and open its **Current portfolio** link. The root opens directly in English; `/2019/`, embedded creatures, `/projects/`, `/me/` and old `/2026/` links also work. The terminal lists the main preview paths; the floating **Dev pages** menu reaches the remaining pages. It does not start the private résumé editor. `npm start` (or `pnpm start`) adds the private résumé editor at `/resume` and uses gateway port 4174. The menu is local only; archive project links never enter public navigation.

Do not run both modes in the same checkout simultaneously: Next permits one dev instance per build directory. The upstream apps use ports 5174 (legacy), 3001 (modern), and 4319 (résumé, full workspace only). These are internal services, not alternate whole-site previews. Their startup links are suppressed; opening the managed legacy server directly redirects browser navigation to the gateway. Override them with `DEV_LEGACY_PORT`, `DEV_WEB_PORT`, and `DEV_RESUME_PORT`; change the gateway with `DEV_PORT`. Stop with Ctrl+C. `npm run dev:web` and `npm run dev:legacy` remain available for isolated app work; they cannot validate whole-site navigation.

```sh
npx playwright install chromium
npm run check        # TypeScript, both builds, artifact tests, browser + axe tests
npm run preview      # rebuild, then serve the exact publishing artifact at http://localhost:4173
# npm run preview:built serves an already verified dist/ without rebuilding.
```

Use `npm run dev` while editing and `npm run preview` for final route checks. Both put the modern page at `/`, the archive at `/2019/`, and projects at `/projects/`. The production preview has no development menu or résumé editor. `npm run test:dev` compares page identity, language and final URLs across development and assembled output, including archive return navigation, compatibility links and missing-page 404s.

Linux browser setup may require `npx playwright install --with-deps chromium` (CI does this).

## Publish

With the [GitHub CLI](https://cli.github.com/) installed and authenticated:

```sh
npm run deploy:production  # queue the existing deployment workflow on remote master
npm run deploy:status      # list recent production deployment runs
```

`npm run deploy` is an alias for `deploy:production`. This deploys committed remote `master`, not local edits. The workflow builds, validates, and publishes `dist/` to `warkentien2.com`; dispatching it does not mean deployment has finished. There is no separate staging host or automatic staging deployment. `/2026/` is now a compatibility prefix, not a staging site. See [deployment commands and staging](../docs/deployment.md#deployment-commands-and-staging).

## Structure and delivery boundary

| Path | Purpose | Published? |
| --- | --- | --- |
| `apps/web/src/` | New portfolio routes, components, static content | Compiled HTML/CSS/JS only |
| `apps/web/public/` | New portfolio public assets | Yes, copied verbatim |
| `apps/legacy/src/` | Archived React implementation | Compiled bundles only |
| `apps/legacy/public/` | Archived images and standalone projects | Yes, copied verbatim |
| `dist/` | Assembled hosting artifact | **The only directory to publish** |
| `docs/` | Architecture, content, deployment, original package manifest | No |
| `.agents/skills/`, `AGENTS.md` | AI contributor instructions | No |
| `scripts/`, `tests/`, `.github/` | Build, validation, automation | No |
| `artifacts/evidence/` | Ignored screenshots, recordings, traces, review reports | No |

Public assets are public even when no page links to them. Never put credentials or development documentation in either `public/` directory. Original banner HTML/JS remains intentionally public as part of the archive. Existing external font, icon, animation, and Bootstrap CDN dependencies in the archive are preserved; it is not an offline archive.

## Routes

| URL | Content |
| --- | --- |
| `/` | Modern English homepage, no language gate |
| `/en/`, `/pt-BR/` | Localized home pages; English canonical is `/` |
| `/{locale}/work/`, `about/`, `journal/` | Statically generated section pages |
| `/{locale}/work/{slug}/` | Four localized engineering case studies |
| `/{locale}/workbench/` | Public Design System demonstration |
| `/2019/` | Original React portfolio with a 2019 archive banner |
| `/legacy/` | Compatibility redirect to `/2019/` |
| `/projects/` | Original standalone motion studies, unlisted and noindex |
| `/me/` | Static redirect to the current English homepage |
| `/2026/…` | Static redirects for previously published modern pages |

All content routes have physical HTML files for direct visits and refreshes on static hosts. The assembler preserves legacy assets and `/projects/`, saves the old homepage at `/2019/`, then places the modern output at the root. `/me` and `/me/` forward to home; prior `/2026/` bookmarks forward to matching pages. Redirect documents use a small location replacement and a no-JavaScript meta refresh, with a visible fallback link. They are not server-side HTTP redirects. Modern scripts/styles, images and fonts use root paths. This owner-approved cutover requires no subdomain or DNS changes.

For live publishing, Pages must use **GitHub Actions**, followed by a manual run of **Deploy static portfolio** on `master`. Publishing `master` directly as a branch serves the repository README instead of building these routes. See the [publishing-source troubleshooting steps](../docs/deployment.md#if-the-domain-shows-readme-text-and-projects-or-2026-return-404).

## Further reading

- [AI task readiness, autonomy, and definition of done](../docs/ai-development.md)
- [Before/after and interactive PR evidence](../docs/evidence.md)
- [Isolated worktrees](../docs/worktrees.md)
- [Owner preferences and PR workflow](../docs/preferences.md)
- [Architecture and technology decision](../docs/architecture.md)
- [Publishing, GoDaddy DNS, and rollback](../docs/deployment.md)
- [Optional free analytics, privacy controls, and static-site security](../docs/analytics-and-security.md)
- [Content, localization, accessibility, and motion](../docs/contributing.md)
- [AI contributor guidance](../AGENTS.md)

GNU GPLv2; see [License.md](../License.md).
