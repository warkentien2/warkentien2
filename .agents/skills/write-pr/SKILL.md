---
name: write-pr
description: Draft or update a pull request with project-native checks, matched visual evidence and verified GitHub attachments.
---

Read the applicable project instructions, template, local skills and capture documentation first. Prefer the project's pinned skill when both personal and local copies exist. Surface substantive conflicts before publication. Keep application invariants and test commands in the project.

Review the actual base and head revisions, diff, existing description, review discussion and attachments. Explain the behavior change, reason, test commands and observed results, baseline failures, limitations and unresolved issues. Preserve relevant discussion, checklist state, evidence and author wording when editing. Re-read immediately before saving and reconcile concurrent edits. Respect the requested publication scope. Merging requires separate authorization.

For visible changes capture the actual base and head with the project's existing tests. Match route, state, fixture, browser, viewport, theme and crop. Label the closest prior state if the UI is new. Embed each matched pair directly in the saved description:

| Before                     | After                        |
| -------------------------- | ---------------------------- |
| ![Prior state](before.png) | ![Proposed state](after.png) |

For interaction or software-flow changes record the trigger, real interaction and observable outcome. Put the video alone in a paragraph. For performance claims measure both revisions with matched environment, inputs and warmup. Give run count, aggregation, units, base, head and delta in a table and chart from the same samples. Disclose unavailable baselines. Mixed changes need every applicable evidence type. Maintenance-only changes can report checks alone.

Keep PR-only media ignored or temporary, inspect for secrets, legibility and meaningful motion. Optimize each selected attachment with pr-evidence optimize FILE --out-dir DIR when installed. Otherwise use lossless PNG and checked H.264/yuv420p MP4 with meaningful audio retained, inspect sizes and shorten oversized recordings. Never commit evidence media.

Check installed gh help for --attach. Supply each file with a matching body reference and --body-file, or use GitHub's drag-and-drop editor. Use native uploaded attachments in the PR body. Preserve previous evidence until replacements are verified. Re-read the saved remote body and open the saved PR with viewer access. Confirm both table images visibly decode and the video plays through the outcome. CI artifacts supplement embedded evidence. Record attachment pending with local paths and the blocker if upload fails. Record uploaded, render verification pending with the PR and unchecked items if inspection is blocked. Retain pending media. Report only observed results.
