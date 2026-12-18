# Résumé links and legacy section anchors

The homepage keeps its current section IDs and adds native fragment targets for the 2019 landmarks. Existing résumés and bookmarks can reach the corresponding content without changing their URLs.

| Existing fragment | Current destination |
| --- | --- |
| `#home` | Hero |
| `#about-me` | Personal story |
| `#mentoring` | Teaching (`#teaching` remains available) |
| `#contact` | Contact (existing ID retained) |

Each ID is unique. Aliases are separate elements at the appropriate section boundary; HTML does not support two IDs on one element. The aliases work on `/`, `/en/`, and `/pt-BR/` and do not require JavaScript. The 2019 archive remains unchanged.

## Source audit — December 18, 2026

The public-only inventory is [tests/fixtures/resume-links.json](../tests/fixtures/resume-links.json). It contains URLs recovered from these available saved variants:

| Variant | Source date | Recoverable evidence |
| --- | --- | --- |
| Staff UI Engineer | December 2, 2026 | Printed homepage and DEV series URLs; no embedded hyperlink annotations |
| Staff Software Engineer — UI/Frontend | December 5, 2026 | Audited PDF: nine annotations, eight distinct public URLs |
| Staff Design Engineer | December 5, 2026 | Audited PDF: eight distinct public URLs |

Both audited PDFs explicitly link to `https://warkentien2.com/#mentoring`, the homepage, and `/projects/`. The latter remains unlisted and noindex; this audit adds no public navigation to it. The fixture also records the GitHub and LinkedIn profiles, two DEV articles, the DEV series, and the referenced `what-input` issue.

The linked ChatGPT conversation body was not accessible through public retrieval. Saved-file metadata tied two additional uploads to that conversation, but those copies had no embedded hyperlinks. The dates above identify the available evidence; they do not establish that these are the owner's latest application files. PDF readers may detect printed URLs automatically. Private PDFs, contact details, and résumé prose are not committed or published.

The DEV articles and series were retrievable during the audit. GitHub's API confirmed the referenced `what-input` issue exists; its closed status does not invalidate the link. LinkedIn did not permit automated retrieval, so its URLs are not classified as broken. Older uploaded copies printed a different LinkedIn handle; the audited PDFs use the current `warkentien2` profile.

## Regression coverage

After `npm run build`, run `node --test tests/resume-links.test.mjs`, or use the usual `npm run check` gate. The native checks open the actual exported HTML for each portfolio URL in all three variant inventories and verify each fragment has exactly one real HTML target. They also cover historical and current section fragments across both languages. Serialized script text cannot satisfy a missing anchor.

The browser tests in [legacy-anchors.spec.ts](../tests/browser/legacy-anchors.spec.ts) verify the destination section and scroll position on direct visits and reloads, with JavaScript enabled and disabled. They also exercise existing `/me/` and `/2026/en/` redirects with a résumé query and fragment.

External URLs are an audit inventory, not a live-network CI requirement. Third-party availability or automated-access restrictions must not make the static portfolio build flaky. Recheck those destinations when preparing new résumé exports, and update the fixture if the exported URLs change.
