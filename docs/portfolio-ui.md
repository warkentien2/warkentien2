# Editing the modern portfolio

The modern homepage and localized detail pages use ordinary Next.js, React, TypeScript, and CSS. The design export is a reference only. It is not imported, read during builds, or needed at runtime. The archive at `/2019/` and unlisted `/projects/` remains isolated. Modern assets use root paths; old `/2026/` URLs forward to current pages.

## Tokens and palettes

`apps/web/src/app/tokens.css` owns colors, font families, spacing, borders, geometry, hard shadows, motion, page width, and grid gaps. Fonts are self-hosted in `apps/web/public/fonts/`; `licenses.txt` contains their SIL Open Font Licenses.

Keep layout and typography tokens on `:root`, separate from palette selectors. Responsive overrides in `styles/responsive.css` then apply to every palette without being shadowed by a palette wrapper.

Four palettes (`swiss`, `paper`, `cobalt`, `night`) set the same semantic color variables. The default is Kinetic Swiss. To add another, add its ID to `palettes` in `content/portfolio.ts`, its localized label to `content/interface.ts`, and its token overrides in `tokens.css`. Each background needs its paired foreground. `--link` is separate from the cobalt surface color so text remains legible on dark themes.

`components/Preferences.tsx` keeps the selected palette on `.portfolio-app[data-palette]` and the document root, where palette tokens are applied before paint. Selection persists in localStorage when available; storage is optional. An early bootstrap applies a saved palette to the document background before paint. With JavaScript, the static layout stays invisible until hydration and fonts are ready, with a five-second failure fallback; early keyboard focus reveals it immediately, and without JavaScript it remains visible. No theme changes the card layout or order.

## Cards and content

`apps/web/src/content/portfolio.ts` contains the typed `tiles` registry. Edit `order` to reorder, `visible` to hide, and `id` to connect an entry to its English and Portuguese `tileCopy`. Presentation is explicit:

```ts
{
  id: 'systems', order: 2, visible: true,
  variant: 'featured', tone: 'paper', category: 'case-study',
  image: 'systems', caseStudy: 'design-systems',
  colors: { background: '#fbf8f2', foreground: '#17171c', accent: '#123ae4' },
}
```

`colors` is optional; omitting it lets the palette assign the tile's colors. Overrides use inline CSS custom properties and apply independently of position and variant. Check contrast when changing color pairs. Available variants are `typography`, `illustration`, `metric`, `interactive`, and `featured`. `components/Gallery.tsx` renders the registry, filters entries, and progressively enhances ordinary links with native dialogs. Full case studies remain directly linkable without JavaScript.

Six selected cards are visible; other audited ideas remain available in the registry with `visible: false`. Card `actions` provide separate Play, article, or workbench links without nesting them inside the expansion trigger. Changing a tile's `tone` changes its color without changing its geometry.

Homepage copy lives in `content/home.ts`; case studies in `content/cases.ts`; career roles and dates in `content/career.ts`; interface labels in `content/interface.ts`. Keep both locales accurate. `HomePage.tsx` composes the hook, selected work, original creatures, philosophy, teaching and career preview. Add a case slug to `caseSlugs` and both locale records to export its route. `content/metadata.ts` provides per-locale canonical/alternate links.

The résumé stays private. Both **Request résumé** buttons open `ResumeRequest`, a native HTML popover with email and **DM me on LinkedIn** choices from `content/contact.ts`. It works without client JavaScript, supports keyboard dismissal and focus restoration, and has English/Portuguese copy. Public navigation says **Career overview**. Never add a résumé PDF or internal receipts to the public build without the owner's instruction. `/projects/` remains an unlisted historical archive; noindex and an unlisted URL do not provide access control. Passwords, recipient tracking and new private case studies are outside this release.

## Images, illustration, and motion

`content/assets.ts` maps image IDs to explicit root-relative paths, optional `srcSet`, intrinsic dimensions, localized alt text and a `kind` of `illustration` or `work`. `Artwork.tsx` uses this metadata directly with lazy loading; case-study lead images load eagerly. Every visible card has an image. Four use the existing labeled illustrative placeholders; Desert Racer and Curious Geckos use original JPEG previews copied from `assets/profile/`. Their separate Play links open the actual experiments. Illustration labels must never imply an employer screenshot or evidence for a measured result.

`CreatureSpecimen.tsx` embeds the tarantula and moth through `/2019/?specimen=…`. React 16 and GSAP stay isolated in the iframe. The hero loads eagerly; the lower moth loads lazily. A same-origin message bridge coordinates pause, reduced motion, page visibility and the moth's original scroll pose. The complete archive retains its own entrance and page composition. Its public banner identifies it as the **2019 portfolio**, and its footer remains dated 2019.

The homepage tarantula has an isolated anatomy/choreography copy in `apps/legacy/src/components/Specimen/Tarantula.jsx` and scoped artwork styles in `_tarantula-artwork.scss`. The original archive component and Sass stay unchanged. The specimen starts halfway through the original twelve-second crawl, keeps the remaining six seconds at their original timing, then stands. Only its horizontal travel is compressed to stay visible. Leg measurements account for the wrapper's 1.25 scale so the zoom is not applied twice.

The tarantula canvas is transparent. Its three semantic tones follow the selected palette: background context = `--surface`, body = `--ink`, blue highlight = `--cobalt`. The bridge forwards only these validated colors and the color scheme; it does not accept arbitrary style declarations. The current 0.5 body alpha and part opacity remain, and its pulse has a specimen-specific keyframe name. Changing palettes updates the existing artwork without restarting it. The moth retains its original dark presentation. Reduced motion shows the tarantula's complete standing pose without playback.

`styles.css` composes ordinary stylesheets in `app/styles/`. `portfolio.css` owns the current homepage composition and readable card treatment; `gallery.css` supplies tile tones; `expanded-card.css` supplies dialog structure. The hero uses one semantic heading and a proportional text gradient, with container-relative sizing for each language. Creature and chart styles are scoped CSS modules. `ChartDemo.tsx` uses sample data with synchronized SVG/table scrolling, native keyboard and touch controls, and distinct series markers. `Workbench.tsx` controls density, button treatment, focus guidance and component state. Both are independent demonstrations, not internal employer tooling or production telemetry.

## Responsive layout and validation

The grid is three columns above 1040px, two columns from 641–1040px and one below. Page margins and gaps come from tokens. Cards grow to fit their complete short descriptions, keeping benchmark scope visible. Deeper detail remains available through keyboard-accessible dialogs and dedicated pages. All four palettes preserve the same card geometry.

Run `npm run check`. Existing tests remain intact; `tests/browser/portfolio.spec.ts` adds direct-load/refresh, dialog focus/Escape, image, palette, workbench, SVG, reduced-motion, and 320px checks. `tests/portfolio.test.mjs` checks new exports and the production boundary. Use the existing commands in [evidence.md](evidence.md) for screenshots and recorded journeys.

Only assembled `dist/` is published. Do not place ZIPs, exported HTML, screenshots of the design reference, contributor instructions, or unused assets in `public/`. Deleting `docs/design/stitch-2026/` must not affect the build. Deployment remains manual and is outside an ordinary PR.

## Content boundaries

The owner's audited material supplies the claims. Use **12+ years** for the blended career. Pipefy's **45 days** refers to a working prototype, followed by implementation and rollout across **5+ squads**. The dropdown audit distinguishes about **78 implementations**, roughly **20 usage patterns** and **four variants**; do not substitute a blanket design-system percentage. Apple describes **four Sales360 projects plus two additional teams**, with D3 calculations and React/SVG rendering. Anywhere's **124 MB → 1 MB** applies to one listing-gallery benchmark; the **0.8-second LCP improvement** is a separate homepage measurement. Teaching includes **250+ students**, **5,000+ reviews** and selected feedback used to train reviewers. Pareto is a qualitative prioritization principle, not a measured 80/20 result. Do not infer employer details from illustrative artwork or publish internal receipts.
