import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { hardenModernHtml } from './harden-modern-html.mjs';
// Only generated output is removed. Neither app's sources are public wholesale.
await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
// Preserve legacy assets and /projects before the modern site takes the root.
await cp('apps/legacy/dist', 'dist', { recursive: true });
await mkdir('dist/2019', { recursive: true });
await cp('apps/legacy/dist/index.html', 'dist/2019/index.html');
await cp('apps/web/out', 'dist', { recursive: true });
// Keep an old archive alias useful without another runtime or host rule.
await mkdir('dist/legacy', { recursive: true });
await writeFile('dist/legacy/index.html', '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex,follow"><link rel="canonical" href="https://warkentien2.com/2019/"><meta http-equiv="refresh" content="0;url=/2019/"><title>2019 portfolio</title></head><body><p><a href="/2019/">Visit the 2019 portfolio</a></p></body></html>');
// Fail explicitly if either app ever claims the preserved projects directory.
const projects = await readFile('dist/projects/index.html');
if (!projects.equals(await readFile('apps/legacy/dist/projects/index.html'))) {
  throw new Error('Modern output must not replace the legacy /projects archive.');
}
await writeFile('dist/.nojekyll', '');
const analytics = JSON.parse(await readFile('dist/analytics.json', 'utf8'));
if (analytics.endpoint && !/^https:\/\/[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.goatcounter\.com\/count$/.test(analytics.endpoint)) {
  throw new Error('Analytics must use the public HTTPS GoatCounter /count endpoint.');
}
await hardenModernHtml({ analyticsOrigin: analytics.aggregateOnlyConfirmed === true && analytics.endpoint ? new URL(analytics.endpoint).origin : '' });
