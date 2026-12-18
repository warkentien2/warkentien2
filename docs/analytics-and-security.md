# Optional analytics and static-site security

## Current state and cost

Analytics is **off** until `apps/web/public/analytics.json` contains the owner's real public GoatCounter endpoint and `aggregateOnlyConfirmed` is `true`. No account, secret, paid plan, hosting function, database, or remote analytics script is added by this PR. Merging does not deploy; the existing manual Pages workflow remains the publishing step.

GitHub Pages hosts the assembled static files. Its repository Insights → Traffic graph measures repository visits and clones, not visits or interactions on this website. GitHub Pages handles network requests and logs IP addresses for security independently of this optional analytics feature.

GoatCounter's hosted service is free for reasonable public usage, including personal sites and small-to-medium businesses. It does not publish a numerical free quota or a metered-overage tariff. This is not an unlimited traffic guarantee. Keep the free account; do not add a paid plan, billing-enabled serverless endpoint, or blocker-bypassing proxy for this portfolio.

## Enable the free service

1. The owner must manually create an account at [GoatCounter](https://www.goatcounter.com/). Its terms prohibit automated account registration. A public count endpoint is sufficient; never add an API key, password, or account credentials to the repository.
2. In **Settings → Data collection**, disable **Sessions**, individual pageview retention, and optional location, browser, operating-system, language and screen-size collection. Leave only aggregate page/event totals. Keep the dashboard private. These are account settings: the client cannot enforce or attest them. Confirm them before enabling the flag below and review them after provider configuration changes.
3. Edit the versioned configuration, review it in a PR, run `npm run check`, merge, and manually deploy:

   ```json
   {
     "endpoint": "https://YOUR-SITE-CODE.goatcounter.com/count",
     "aggregateOnlyConfirmed": true
   }
   ```

   Substitute the actual lowercase site code. Only an exact HTTPS `*.goatcounter.com/count` address is accepted, without query, fragment, custom port, credentials, or custom proxy domain. The build derives its CSP allowance from this same file. The browser loads it once per document from its own origin; a failed or malformed response leaves collection off. Configuration is public, not a secret.

4. Verify one real visit after publishing. Do not interpret counts as unique people or assume zero recorded activity means nobody visited: blockers, opt-outs, network failures and privacy signals intentionally reduce coverage.

To stop collection, set `aggregateOnlyConfirmed` to `false`, rebuild and deploy. Clearing the endpoint also disables it. No service must be kept running to make the portfolio work. Removing the GoatCounter account stops its collection independently of a future deployment.

## What is counted

| Metric | Meaning |
| --- | --- |
| Public page view | First view of an allowlisted modern route in a loaded document; `/en/` is normalized to `/` |
| Card selection | First selection of each of the six public work cards in that route/document |
| Named link | First selection of a specifically marked link: work, career, teaching, articles, games, contact, résumé choices, archive or workbench |
| Page bottom | Footer bottom became visible after scrolling; this does not establish that the visitor read everything |

Next client navigation is observed through `usePathname`; every allowlisted route is counted at most once per loaded document. Refreshing creates a new count. Card clicks can expand a dialog or open a detail page in a new tab; these are selections, not confirmed reading or conversions. The résumé-email event says only that its link was selected, not that an email was sent. Counts are aggregate totals, not funnels or recruiter identities.

The client sends only a fixed path/event label (`p`) and, for an event, `e=true` to the documented GET `/count` endpoint. It does not send titles, text, link destinations, email bodies, referrers, query strings, fragments, campaign parameters, screen size, browser properties, visitor IDs or session IDs. As with any HTTPS request, the network provider receives the source IP and normal browser headers; disabling server-side Sessions and optional collection matters.

Collection runs only on HTTPS `warkentien2.com` and `www.warkentien2.com`, in the top-level document, on the explicit modern-route allowlist. `/projects/`, `/2019/`, `/legacy/`, `/me/`, `/2026/`, private résumé tools, unknown paths, localhost, previews, and iframes are excluded. A compatibility redirect can still lead to an ordinary counted home-page view.

## Visitor control and blocking

- No analytics cookies, persisted tracking IDs, fingerprinting, session replay, permission prompt, or remote JavaScript SDK.
- Do Not Track and Global Privacy Control suppress collection. A blocked preference read also suppresses it.
- The footer's **Privacy** disclosure provides an immediate opt-out. Only that requested boolean preference is stored locally; existing theme and notice preferences remain functional local state and are never transmitted.
- Requests omit credentials and referrers, never delay navigation, do not retry, and silently tolerate failure. No CNAME cloaking, reverse proxy or ad-blocker evasion.
- At most 40 attempted counts per loaded document, with in-memory deduplication. This limits ordinary browser noise; it is **not** server-side rate limiting or protection from someone spoofing the public count endpoint. Hosted anti-abuse controls and fair use apply.
- Browser/VPN products may silently block the analytics domain. This is different from declaring the portfolio dangerous. No implementation can guarantee every security vendor's classification.

The design is deliberately limited to aggregate statistics for improving this site. Cookie-free alone is not a universal consent exemption. The footer supplies transparency and a free objection mechanism; this implementation does not certify compliance in every jurisdiction. If a use case or applicable requirement needs prior consent, keep the feature off rather than adding intrusive collection or a surprise banner.

## Security and bot-related cost controls

- Production remains static HTML/CSS/JavaScript: no public write API, database, login, server-side rendering or visitor-triggered Actions runs.
- The assembler adds a real **meta Content Security Policy** to modern exported HTML. Required inline scripts receive exact SHA-256 hashes; arbitrary inline scripts and external scripts are blocked. Styles permit the inline properties required by React and the palette controls. Connections are restricted to the site and, only when configured, the exact GoatCounter origin. Objects, base-URL changes and form submissions are blocked.
- Modern pages send no referrer information, through actual browser-supported metadata. This also avoids passing private query strings when following external links.
- The policy is generated after export. `npm run preview` tests the actual hardened publishing artifact; development does not pretend to enforce the production hash policy.
- Meta CSP cannot enforce HSTS, `frame-ancestors`, X-Frame-Options or `nosniff`. GitHub Pages does not consume Netlify-style `_headers` files, and a static Next export cannot install server response headers. No inert header configuration is presented as protection.
- Legacy archive HTML and all 27 studies retain their bytes and behavior. They still use historical external HTTPS font/style/GSAP resources, including scripts without integrity hashes. Their separate documents are outside the modern CSP. This is a known preservation boundary, not a claim that the archive has been fully hardened.
- Private résumé editor, development tools, documentation, tests and review evidence stay out of `dist/`. The existing `/projects/` page is unlisted/noindex **but public**, not password-protected.
- Validation cancels superseded runs and has a 30-minute job timeout. Deployment remains manual, serialized, master-only, with bounded build/deploy jobs and the existing restricted permissions. Evidence expires after 14 days.

GitHub documents a 100 GB/month **soft** Pages bandwidth limit and possible throttling or interruption above limits; it does not document a traffic-metered overage bill. This architecture avoids adding such a billable backend. Standard public-repository Actions runners are free; larger runners and storage have separate rules. Static hosting and the provider's network protections reduce exposure, but cannot guarantee uninterrupted service during an attack or remove junk from every analytics count.

## Domain checks and account protections

Passive checks on 2026-12-11 observed HTTP apex, HTTP www and HTTPS www redirecting with 301 to HTTPS apex; `/`, `/me/`, `/projects/` and `/2019/` returned 200. `/me/` is an HTML compatibility redirect, not an HTTP 301. A Google Public DNS-over-HTTPS lookup returned the four GitHub Pages apex A records and the `www` CNAME to `warkentien2.github.io`. The expected `_github-pages-challenge-warkentien2.warkentien2.com` TXT name returned NXDOMAIN. This does not inspect the account's verification status; check the generated name/value in account Settings → Pages. The executor's HTTPS requests use a TLS proxy, so the origin certificate was not independently inspected. No domain changes were made.

At account level, retain GitHub's **Enforce HTTPS**, verify ownership under account Settings → Pages, and retain the required DNS TXT verification record. Verification helps prevent domain takeover. Avoid wildcard DNS records; preserve unrelated mail records. The working apex/www redirects do not prove account-level domain verification is enabled. Use 2FA/passkeys and recovery methods on GitHub and the domain registrar; these are account settings, not code changes.

## Primary references

- [GoatCounter free-use and account terms](https://www.goatcounter.com/help/terms)
- [Documented count endpoint](https://www.goatcounter.com/help/pixel), [sessions](https://www.goatcounter.com/help/sessions), [privacy](https://www.goatcounter.com/help/privacy), and [consent discussion](https://www.goatcounter.com/help/gdpr)
- [ICO statistical-purpose exception](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/what-are-the-exceptions/)
- [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits), [IP security logging](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages), and [repository traffic](https://docs.github.com/en/repositories/viewing-activity-and-data-for-your-repository/viewing-traffic-to-a-repository)
- [GitHub Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions)
- [HTTPS on Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https) and [domain verification](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages)
