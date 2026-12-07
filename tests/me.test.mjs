import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('previous application links export a static redirect to the English homepage', async () => {
  const html = await readFile('dist/me/index.html', 'utf8');
  assert.match(html, /<html lang="en"/);
  assert.match(html, /rel="canonical" href="https:\/\/warkentien2\.com\/"/);
  assert.match(html, /name="robots" content="noindex, follow"/);
  assert.match(html, /http-equiv="refresh" content="0;url=\/"/);
  assert.match(html, /href="\/">Continue to the portfolio/);
  assert.doesNotMatch(html, /13\+|hero-grid|topology-stats/);
});

test('all previously published modern URLs retain matching static compatibility pages', async () => {
  const routes = ['', ...['en', 'pt-BR'].flatMap(locale => [
    `${locale}/`,
    ...['about', 'work', 'journal', 'workbench'].map(section => `${locale}/${section}/`),
    ...['design-systems', 'frontend-performance', 'data-visualization', 'creative-engineering'].map(slug => `${locale}/work/${slug}/`),
  ])];
  for (const route of routes) {
    const html = await readFile(`dist/2026/${route}index.html`, 'utf8');
    const destination = !route || route === 'en/' ? '/' : `/${route}`;
    assert.ok(html.includes(`content="0;url=${destination}"`), route);
    assert.ok(html.includes(`href="https://warkentien2.com${destination}"`), route);
    assert.match(html, /name="robots" content="noindex, follow"/);
  }
  const alias = await readFile('dist/legacy/index.html', 'utf8');
  assert.match(alias, /content="0;url=\/2019\/"/);
});
