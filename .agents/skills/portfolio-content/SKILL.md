---
name: portfolio-content
description: Add or edit localized pages, articles, and interactive UI in this repository modern portfolio. Use for portfolio content and component work, excluding archived 2019 pages.
---

Read `docs/contributing.md` for locale and authoring conventions. Work in `apps/web`; leave the archive isolated. The modern English homepage is `/`; localized details are under `/{locale}/`. Public assets use root paths without a basePath. The original site is archived at `/2019/`, linked with a plain anchor. Keep `/projects/` unlisted and noindex, without public navigation links. Preserve `/me/` and `/2026/` compatibility redirects. The site exports to static files: new dynamic route segments need all parameters enumerated at build time. Strings belong in typed locale content, and each locale needs correct HTML language and route metadata.

Use build-time components for content and small client components for interaction. Preserve semantic navigation, keyboard focus, and reduced-motion alternatives. Do not seed fabricated work history or blog entries. Keep development notes outside public assets.

For new routes or interactions, extend the artifact/browser tests with observable behavior. Run `npm run check` against the combined output; both archive links must still resolve. Language changes currently go to locale home pages; account for this when implementing equivalent-page switching.

Follow the shared READY-to-PR process in `AGENTS.md` and `docs/ai-development.md`. For relevant visual or interactive changes, use the existing Playwright capture/recording commands in `docs/evidence.md`; do not add a competing test framework.
