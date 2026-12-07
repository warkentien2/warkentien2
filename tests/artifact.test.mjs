import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  return (await Promise.all(entries.map((entry) => entry.isDirectory() ? walk(path.join(dir, entry.name)) : path.join(dir, entry.name)))).flat();
}
test('all modern routes have static HTML and the correct language', async () => {
  for (const locale of ['en', 'pt-BR']) {
    for (const route of ['', 'work/', 'about/', 'journal/']) {
      const html = await readFile(`dist/${locale}/${route}index.html`, 'utf8');
      assert.ok(html.includes(`lang="${locale}"`));
      assert.match(html, /<h1[ >]/);
      assert.match(html, /href="\/"/);
      assert.doesNotMatch(html, /href="(?:https:\/\/warkentien2\.com)?\/projects\/"/);
    }
  }
});
test('legacy entry bundles resolve at their deployed URL', async () => {
  const html = await readFile('dist/2019/index.html', 'utf8');
  const bundles = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)];
  assert.ok(bundles.length >= 2);
  for (const [, url] of bundles) await readFile(`dist${url}`);
  await readFile('dist/awwwards.png');
});
test('original projects path preserves every file byte for byte', async () => {
  const source = 'apps/legacy/public/projects';
  for (const file of await walk(source)) {
    assert.deepEqual(await readFile(path.join('dist/projects', path.relative(source, file))), await readFile(file), file);
  }
});
test('neutral motion study paths preserve all original artwork assets', async () => {
  for (let index = 1; index <= 27; index++) {
    const source = `apps/legacy/public/projects/banners/300x250_v${index}`;
    for (const file of await walk(source)) {
      const relative = path.relative(source, file);
      assert.deepEqual(await readFile(path.join(`dist/projects/studies/${index}`, relative)), await readFile(file), file);
    }
    const html = await readFile(`dist/projects/studies/${index}/index.html`, 'utf8');
    assert.doesNotMatch(html, /(?:content-ad|content_ad|container_ad|background_exit_ad)/);
  }
  const gallery = await readFile('dist/projects/index.html', 'utf8');
  assert.doesNotMatch(gallery, /disable any ad blocker|banners\/300x250_/i);
});
test('deployment contains no development instructions, sources, or dependencies', async () => {
  const files = await walk('dist');
  assert.equal((await readFile('dist/CNAME', 'utf8')).trim(), 'warkentien2.com');
  await readFile('dist/.nojekyll');
  await readFile('dist/404.html');
  for (const file of files) {
    assert.doesNotMatch(file, /(?:^|\/)(?:node_modules|docs|scripts|tests|artifacts|playwright-report|test-results|\.codex|\.agents|\.github)(?:\/|$)/);
    assert.doesNotMatch(file, /(?:AGENTS|SKILL|README)\.md$/);
    // Archive banner source maps are historical public assets; new app maps stay private.
    if (!file.includes('/projects/')) assert.ok(!file.endsWith('.map'), file);
  }
});

test('English is the root page and the archived site retains its runtime', async () => {
  const modern = await readFile('dist/index.html', 'utf8');
  assert.match(modern, /<html lang="en"/);
  assert.match(modern, /<h1[ >]/);
  assert.doesNotMatch(modern, /Choose your language|Escolha seu idioma/);
  assert.match(modern, /rel="canonical" href="https:\/\/warkentien2\.com\/"/);
  const assets = [...modern.matchAll(/(?:src|href)="(\/_next\/[^"]+)"/g)];
  assert.ok(assets.length > 0);
  for (const [, url] of assets) await readFile(`dist${url}`);
  const legacy = await readFile('dist/2019/index.html', 'utf8');
  assert.match(legacy, /id="root"/);
  assert.match(legacy, /2019 portfolio/);
  assert.doesNotMatch(legacy, /\/_next\//);
  const gallery = await readFile('dist/projects/index.html', 'utf8');
  assert.match(gallery, /name="robots" content="noindex, nofollow"/);
  assert.match(gallery, /July 2016 – December 2018/);
  assert.match(gallery, /Joined as a Front-End Developer and later promoted to Studio Squad Lead/);
});

test('local development gateway and private résumé stay out of the production artifact', async () => {
  const files = await walk('dist');
  assert.ok(!files.some(file => /(?:^|\/)(?:__dev|resume)(?:\/|$)/.test(file)));
  for (const file of ['dist/index.html', 'dist/projects/index.html', 'dist/me/index.html', 'dist/2019/index.html', 'dist/2026/index.html']) {
    assert.doesNotMatch(await readFile(file, 'utf8'), /__dev\/switcher|portfolio-dev-switcher/);
  }
});

test('portfolio routes share the original archive favicon', async () => {
  const archiveIcon = await readFile('apps/legacy/public/logo.png');
  assert.deepEqual(await readFile('dist/logo.png'), archiveIcon);
  assert.deepEqual(await readFile('dist/projects/logo.png'), archiveIcon);
  const fallback = await readFile('dist/favicon.ico');
  assert.equal(fallback.readUInt16LE(0), 0);
  assert.equal(fallback.readUInt16LE(2), 1);
  for (const file of ['dist/index.html', 'dist/en/index.html', 'dist/pt-BR/index.html', 'dist/en/workbench/index.html', 'dist/me/index.html', 'dist/2026/index.html', 'dist/2019/index.html']) {
    assert.match(await readFile(file, 'utf8'), /rel="(?:shortcut )?icon"[^>]*href="\/logo\.png"/i, file);
  }
  assert.match(await readFile('dist/projects/index.html', 'utf8'), /rel="icon" href="logo\.png"/);
});
