# Architecture decision: two applications, one static artifact

## Modern app

Use Next.js App Router with React and strict TypeScript, `output: 'export'` and `trailingSlash: true`, without a basePath. Pages are generated at build time; the host only serves files. This gives blog entries and localized subpages indexable HTML and independent titles without adding a custom prerender pipeline. Keep Server Components as the default (they run during the build), adding small client components for interaction. Static content does not limit animation complexity.

React + Vite would also work, especially for a single-page experience. For this portfolio's many subpages, localized metadata, and future articles, Next's route and static generation conventions justify the extra framework. Vite alone would require multi-page entry points or a prerender system to provide the same HTML behavior. Do not use an SPA fallback to disguise missing static pages.

[Next.js static export documentation](https://nextjs.org/docs/app/guides/static-exports) and [Vite static deployment documentation](https://vite.dev/guide/static-deploy.html).

No request-time APIs, cookies, middleware/proxy, server actions, ISR, or default server image optimization. Next Image is configured unoptimized; create correctly sized modern image variants ahead of time, provide dimensions and responsive sizes, and budget their download cost. Self-host fonts rather than adding build-time font network dependencies.

## Legacy app

The archive has its own React 16 and ReactDOM 16 dependencies. Vite replaces the old Create React App build tool; JSX files use `.jsx`, SCSS compiles directly, and asset URLs are based at `/`. The original components, animations, copy, and standalone banners are retained. No need to port them to modern React or TypeScript to start the new site. React versions never share a browser root or runtime bundle.

The local preview binds the configured loopback address directly and uses `serve-handler` with the same ETag and compression behavior as the previous `serve` CLI. This avoids probing host network interfaces in isolated executors. Both handler and compression are direct development dependencies; preview requests still serve only assembled `dist/`.

The old `react-scripts`, `gh-pages`, and unused JSON loader are removed; npm now owns one workspace lockfile. `docs/legacy-package.json` records the original package manifest. Old compiled CSS and maps are retained as historical source reference, but SCSS is authoritative and the old generated files are not deployed.

This is a preservation boundary, not a claim that the 2019 implementation meets current accessibility or dependency standards. Validate it separately and review any future archive fixes explicitly. CDN libraries and remotely linked resources may age independently.

The `/projects/` gallery uses neutral `/projects/studies/{number}/` preview URLs. Vite copies each original `public/projects/banners/300x250_v{number}/` directory to that static alias at build time and internally maps the same paths during legacy development. Historical URLs remain available. This avoids EasyList's `/300x250_` network rule; artwork IDs formerly matching `#content-ad`, `#content_ad`, and `#container_ad` use neutral study names, with their CSS/JavaScript references updated together. No advertising metadata, ad-serving SDK, blocker detection, or allowlisting is needed. The compatibility aliases add approximately 4.9 MB to the static artifact, not to a page's requested assets.

`tests/fixtures/preview-filter-rules.json` records the inspected EasyList version and specific matching rules. The browser regression applies those network and cosmetic rules, proves filtering remains active, loads all 27 previews, and exercises keyboard replay and direct refresh. It is a focused regression, not a claim that every extension or custom filter configuration has been tested. Third-party archive font, icon, and GSAP dependencies remain unchanged.

## Compatibility routes and the archived compact page

The modern English homepage is `/`; `/en/` remains a localized alias with the root as its canonical URL. Portuguese remains at `/pt-BR/`. Section pages remain under `/{locale}/`. The localized layouts preserve their document language in static HTML.

`apps/web/src/app/me/page.tsx` replaces the compact page at `/me/` with a static redirect to `/`. The compact page source and its assets remain in `apps/legacy/public/me/` as historical reference. `apps/web/src/app/2026/[[...path]]/page.tsx` enumerates previously published modern paths and forwards each to its current location. Both use `CompatibilityRedirect`: immediate browser location replacement preserving query/fragment, a no-JavaScript meta refresh, canonical metadata, and a visible fallback link. Unknown paths still return 404. This requires no runtime server, middleware, account, or host redirect configuration.

## Local development

`npm run dev` starts the modern app and archive behind a loopback gateway at `http://localhost:3000/`. English is directly available at the root; the archive, creature embeds, projects and compatibility paths work at the same origin. This mode does not start or expose the private résumé editor. `npm start` adds the résumé editor and uses port 4174. Upstream ports and the gateway port can be overridden per worktree. `npm run dev:web` starts only Next for isolated modern work.

The gateway routes modern paths and assets to Next, `/2019/` and legacy assets to Vite, and (full workspace only) `/resume` and its private API to the résumé process. It injects the development switcher script into HTML; the script displays its menu only in the top-level window. None of this gateway or menu is included in the production artifact.

Startup waits for the apps, then advertises only the gateway and its public paths. Child-process logs retain diagnostics but do not advertise isolated app origins. In combined mode, Vite redirects direct HTML visits to the gateway; proxied requests carry a development-only marker to avoid a loop. Isolated `dev:legacy` is still available for archive implementation work. Vite uses MPA mode, so unknown archive and project paths return 404 instead of falling back to the old homepage.

`npm run preview` rebuilds both apps and serves the assembled `dist/`, exactly the directory supplied to the publishing workflow. `preview:built` serves existing output for checks/evidence that already built it. Development regression checks compare route destinations, page headings and languages against the assembled output and exercise the archive banner's return link in both modes.

## Build composition

1. Next exports the modern root, localized pages and compatibility documents to `apps/web/out/`.
2. Vite builds the archive to `apps/legacy/dist/` and preserves every project asset and study alias.
3. `scripts/assemble.mjs` creates a clean `dist/`, copies the legacy output to its root, saves the old entry document at `dist/2019/index.html`, then overlays the modern export at the root. Legacy bundles retain their `/assets/` paths and original standalone projects retain `/projects/`.
4. The assembler adds `/legacy/` as an archive alias and checks the modern output has not replaced the projects page. Modern export supplies `404.html`; legacy output retains the CNAME. `dist/.nojekyll` preserves underscore-prefixed Next assets on hosts that use Jekyll.

The artifact works on GitHub Pages or another host serving directory `index.html` files. No SPA fallback, subdomain or DNS change is needed. The owner authorized replacing the public root with the modern English portfolio and moving the original homepage to `/2019/`. `/projects/` remains unlisted and noindex; that is discoverability guidance, not authentication.

Next Link and public asset paths are root-relative, with no `/2026` prefix. Use normal anchors to cross into `/2019/`. CNAME remains sourced from the legacy public directory and is preserved by assembly.

Docs, tests, AI instructions, package metadata, and node_modules are never copied wholesale. Source maps from historical standalone projects remain archive assets; modern bundle source maps are disabled by default.

## Delivery stages

The modern app now includes a localized editorial tile grid, four palettes, four engineering case studies, a workbench, and an SVG demonstration. Typed content, presentation variants, and design tokens remain separate; see [portfolio customization](portfolio-ui.md). Design-reference files are not application inputs. The journal links to actual published technical articles rather than seeding fictional local posts.

Before launch, review on real devices and with assistive technology, and review social images and search indexing for the final published content. Deployment stays manual. The original portfolio is preserved at `/2019/`; original project URLs remain available.
