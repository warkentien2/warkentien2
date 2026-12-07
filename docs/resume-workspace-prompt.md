# Implement the private résumé workspace

Build the smallest useful end-to-end version of a single-user résumé editor and audit at local `/resume`. Work on the branch of this PR while it is open. Read `AGENTS.md`, the engineering guide, and the existing build and test scripts. Deliver working software in the implementation pass. The owner should be able to print a usable résumé before answering a single audit question.

## Context and access

This public repository assembles a Next.js static export at the root and a legacy archive at `/2019/`, with preserved `/projects/` assets. GitHub Pages serves the assembled `dist/`. For v1 provide a single npm command that opens or serves the workspace at a loopback URL ending in `/resume`. Keep the private app and data out of the public artifact, sitemap, menus, client bundles, and service worker caches. Keep the existing public site and manual deployment flow intact. If a hosted version is requested later, it needs authenticated server-side reads, edits, and downloads through a suitable host. A password field in a static page cannot protect its files.

Extract the owner's private context bundle at the repository root or accept its files directly from the task attachments. Paths are relative to the repo root:

| Input | Use |
| --- | --- |
| `resume-private/input/day-0.pdf` | Original wording, historical titles, dates, and initial bullet inventory. |
| `resume-private/input/day-0.txt` | Searchable extraction of the same PDF. Consult the PDF for layout or ambiguities. |
| `resume-private/input/audit.docx` | Editorial review with questions, possible evidence, and suggested wording. |
| `resume-private/input/audit.md` | Searchable companion to that review. |
| `resume-private/input/context.md` | Optional thread excerpts, wording preferences, and leads to verify. The owner can append future answers here. |

Use the supplied inputs to seed real résumés privately in the owner's checkout. Support a repeatable local import so a fresh clone can reproduce the seed after the bundle is extracted. Store owner data, working state and backups under the ignored `resume-private/` directory or another explicitly private local location. Public source, tests, screenshots, PR text and fixtures should contain synthetic examples. If the original PDF is unavailable, keep the baseline pending and make the rest of the app work with synthetic data. Treat AI suggestions as proposals; surface conflicting counts, titles, or dates for the owner to resolve.

## 1. Open, edit, and print a résumé first

Offer six named profiles: **Staff UI Engineer**, **Staff Frontend Engineer**, **Staff Software Engineer – UI/Frontend**, **Design Systems Specialist**, **Design Engineer**, and **Staff Software Engineer**. Titles can have editable aliases. Keep actual employer titles and dates consistent. UI architecture can be a supported positioning theme. For broad software engineering, emphasize verified work across system boundaries and accurately describe service or infrastructure contributions.

Use one chronological source of truth with stable role and achievement IDs. Give each profile a headline, summary, ordered selection, optional wording overrides, and a small relevant stack per role. Base the starting selections on documented experience. Favor system design, migration, and adoption for Design Systems; craft and design-to-code decisions for Design Engineer; platform, data flow and integrations for broader engineering. Make every profile printable after the initial import. Preserve details that do not fit a particular export in the timeline.

Make the paper preview the editor. Click a headline, summary, or bullet to edit plain text in place, save, or cancel. Support keyboard use and paste. Show affected profiles and offer **Update all profiles** and **Use wording for this profile** for a bullet. When a shared fact changes, flag existing overrides for review. Let the owner move, pin, hide, and restore bullets in the preview. Hiding a bullet here preserves its timeline entry. Save edits across reloads and restarts. Indicate which text is saved before exporting.

Give **Print / Save as PDF** and **Download HTML** prominent positions. Use selectable, single-column text, US Letter print styles, useful links, natural page breaks, and headings kept with their first bullet. Aim for two pages where the content warrants it. Show approximate page boundaries if feasible; verify with actual browser print output. Exclude controls, badges, audit notes, and hidden bullets. The HTML download must be a single offline file containing only that profile's visible résumé and embedded styles. Keep it printable without JavaScript or network access.

## 2. Keep the full timeline and a trustworthy Day 0

Before editorial changes, capture the exact original alongside a dated, immutable bullet snapshot. The previous audit found 38 bullets across 10 roles. Verify those counts against the supplied PDF and flag discrepancies. Reimporting must preserve IDs, the baseline and later edits.

Group by employer in reverse chronological order. Start with the strongest relevant achievements; provide “Show all N” and a compact role stack. Identify profile relevance with labeled, color-coded badges. Rank suggestions using separate, editable judgments about scope/seniority (feature, team, multiple teams, organization), impact (a concrete change for users, delivery, reliability, cost, or the business), and evidence (measured, estimated with basis, qualitative, unresolved). Explain the ordering briefly. Support manual selection and high-value qualitative stories.

Compare approved current content with Day 0 by stable ID. Show added, refined, removed/archived, and unchanged totals with a before/after view. Profile-only edits, reordering and tags must not inflate the timeline counts. Archive reversibly. A wording change and stronger supporting evidence can be tracked separately.

## 3. Make the audit one conversation on the timeline

Use a large accessible modal with one question at a time, the employer, the original/current bullet and a short explanation of why the answer matters. Seed questions from the private audit. Ask for one missing detail such as what an adopting team shipped, the original denominator, which user task became possible, or who stopped waiting for whom. Also ask discovery questions that can surface previously unlisted achievements at any employer. Support rough notes, unknown, skip, save and close, and continued work after restart. Allow a single answer to suggest separate candidate stories at multiple employers.

When relevant, ask about the team objective, KPI, baseline, unit, affected population, time window, ownership and evidence. Distinguish observed results from estimates, proposals, and company-wide metrics. Preserve qualifiers. Do not invent business value. Let the owner keep wording, approve a revision, archive or reopen a bullet. Award a labeled checkmark after deliberate review. Show “X of Y active bullets audited (Z%)”; handle zero active bullets. Keep this separate from Day 0 counts. **Continue audit** resumes the unfinished item. Support focus management, keyboard, and mobile.

## 4. Package the answers for AI

Add **Copy for AI** and a Markdown download scoped to one role, changed items, or the complete timeline. Include stable IDs, source wording, approved text, owner answers, evidence, uncertainty and profile relevance. Ask the receiving AI for suggested edits keyed by ID, unsupported claims, and the next best question. Applying suggestions requires owner approval. A manual handoff to ChatGPT or Codex is sufficient. Use existing tools and simple private persistence. No external AI account or service is needed to use the workspace.

## Verify and finish

Use synthetic data in shareable evidence. Verify all six profiles with real browser printing, including a two-page export; scoped and shared edits across profile switches and reload; an override flagged after a shared correction; offline HTML and PDF text, links and page breaks; full-timeline retention; audit resume/checkmarks/progress; baseline integrity and archive/restore; and scoped AI exports. Confirm the assembled public site excludes private data and serves no private workspace, including when a private synthetic marker exists locally. Run the repository checks, include relevant UI/interaction evidence in the PR, and report the exact start command, private data and backup locations, and shortest path to the first PDF. Leave merging and deployment to the owner.
