import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { hardenModernHtml, secureModernHtml } from '../scripts/harden-modern-html.mjs';

const inline = 'window.__appearance = "night";\n';
const html = `<!doctype html><html><head><meta charset="utf-8"><link rel="preload" href="/_next/static/app.js" as="script"><script>${inline}</script><script src="/_next/static/app.js"></script></head><body><h1>Portfolio</h1><script>self.__next_f.push([1,"page data"])</script></body></html>`;

test('static CSP permits emitted scripts without allowing arbitrary inline or remote scripts', () => {
  const result = secureModernHtml(html);
  const policy = result.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
  const scripts = policy.split('; ').find((item) => item.startsWith('script-src '));
  assert.ok(scripts.includes(`'sha256-${createHash('sha256').update(inline).digest('base64')}'`));
  assert.ok(scripts.includes(`'sha256-${createHash('sha256').update('self.__next_f.push([1,"page data"])').digest('base64')}'`));
  assert.doesNotMatch(scripts, /unsafe-inline|unsafe-eval|https:|\*/);
  for (const restriction of ["object-src 'none'", "base-uri 'none'", "form-action 'none'", "connect-src 'self'"]) {
    assert.ok(policy.includes(restriction));
  }
  assert.ok(result.indexOf('charset="utf-8"') < result.indexOf('Content-Security-Policy'));
  assert.ok(result.indexOf('Content-Security-Policy') < result.indexOf('rel="preload"'));
  assert.match(result, /name="referrer" content="no-referrer"/);
  assert.equal(secureModernHtml(result), result);
});

test('only an exact HTTPS GoatCounter origin can be allowed to receive analytics', () => {
  const result = secureModernHtml(html, { analyticsOrigin: 'https://portfolio.goatcounter.com' });
  assert.match(result, /connect-src 'self' https:\/\/portfolio\.goatcounter\.com;/);
  for (const origin of [
    'http://portfolio.goatcounter.com', 'https://goatcounter.com',
    'https://portfolio.goatcounter.com.evil.example', 'https://*.goatcounter.com',
    'https://user:password@portfolio.goatcounter.com', 'https://portfolio.goatcounter.com/count',
    'https://portfolio.goatcounter.com?secret=value', 'https://portfolio.goatcounter.com:8443',
    "https://portfolio.goatcounter.com; script-src 'unsafe-inline'",
  ]) assert.throws(() => secureModernHtml(html, { analyticsOrigin: origin }));
  assert.throws(() => secureModernHtml('<html><body>Missing head</body></html>'), /head/);
});

test('hardening covers modern deep links and 404s while preserving archive and project files', async (t) => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'portfolio-security-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const modernDir = path.join(root, 'modern');
  const outputDir = path.join(root, 'dist');
  const modern = ['index.html', '404.html', 'pt-BR/index.html', 'me/index.html'];
  const preserved = ['2019/index.html', 'projects/index.html', 'projects/studies/1/index.html'];
  for (const relative of modern) {
    for (const directory of [modernDir, outputDir]) {
      await mkdir(path.dirname(path.join(directory, relative)), { recursive: true });
      await writeFile(path.join(directory, relative), html);
    }
  }
  for (const relative of preserved) {
    await mkdir(path.dirname(path.join(outputDir, relative)), { recursive: true });
    await writeFile(path.join(outputDir, relative), html);
  }
  await hardenModernHtml({ modernDir, outputDir });
  for (const relative of modern) assert.match(await readFile(path.join(outputDir, relative), 'utf8'), /Content-Security-Policy/);
  for (const relative of preserved) assert.equal(await readFile(path.join(outputDir, relative), 'utf8'), html);
  assert.equal(await readFile(path.join(modernDir, 'index.html'), 'utf8'), html);
});

test('CI work is bounded and deployment still requires a manual dispatch', async () => {
  const ci = await readFile('.github/workflows/ci.yml', 'utf8');
  const deploy = await readFile('.github/workflows/deploy.yml', 'utf8');
  assert.match(ci, /concurrency:\s*\n\s*group:.*github\.event\.pull_request\.number.*github\.ref/);
  assert.match(ci, /cancel-in-progress: true/);
  assert.match(ci, /timeout-minutes: 30/);
  assert.match(deploy, /workflow_dispatch:/);
  assert.doesNotMatch(deploy, /^\s+(?:push|pull_request|schedule):/m);
  assert.match(deploy, /if: github\.ref == 'refs\/heads\/master'/);
  assert.match(deploy, /cancel-in-progress: false/);
  assert.equal((deploy.match(/timeout-minutes:/g) || []).length, 2);
});
