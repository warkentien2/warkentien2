import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const inventory = JSON.parse(await readFile(new URL('./fixtures/resume-links.json', import.meta.url), 'utf8'));
const portfolioHosts = new Set(['warkentien2.com', 'www.warkentien2.com']);

async function readPage(url) {
  const pathname = decodeURIComponent(url.pathname).replace(/^\/+/, '');
  const file = path.join('dist', pathname, 'index.html');
  const html = await readFile(file, 'utf8');
  assert.match(html, /<!doctype html>/i, `${url.href} must have its own exported HTML document`);
  return html;
}

function idsInMarkup(html) {
  // Next's serialized data can mention IDs that never become HTML elements.
  // Only count attributes on actual tags, excluding scripts, styles and comments.
  const markup = html
    .replace(/<script\b[\s\S]*?<\/script\s*>/gi, '')
    .replace(/<style\b[\s\S]*?<\/style\s*>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');
  return [...markup.matchAll(/<[a-z][^>]*>/gi)]
    .map(([tag]) => tag.match(/\sid\s*=\s*(["'])(.*?)\1/i)?.[2])
    .filter(Boolean);
}

function assertFragment(html, url) {
  const id = decodeURIComponent(url.hash.slice(1));
  assert.equal(idsInMarkup(html).filter(value => value === id).length, 1,
    `${url.href} must resolve to exactly one real HTML fragment target`);
}

for (const variantId of ['ui', 'frontend', 'design']) {
  test(`${variantId} résumé portfolio destinations resolve in the publishing artifact`, async () => {
    const variant = inventory.variants.find(item => item.id === variantId);
    assert.ok(variant, `Missing audited ${variantId} résumé URL inventory`);
    const urls = variant.urls.map(value => new URL(value))
      .filter(url => portfolioHosts.has(url.hostname));
    assert.ok(urls.length > 0, `${variant.name} must include a portfolio destination`);
    for (const url of urls) {
      const html = await readPage(url);
      if (url.hash) assertFragment(html, url);
    }
  });
}

test('old résumé landmarks and current section links have unique static targets in each locale', async () => {
  const fragments = ['home', 'about-me', 'mentoring', 'contact', 'main', 'selected-work', 'teaching'];
  for (const route of ['/', '/en/', '/pt-BR/']) {
    const url = new URL(route, 'https://warkentien2.com');
    const html = await readPage(url);
    for (const fragment of fragments) {
      url.hash = fragment;
      assertFragment(html, url);
    }
  }
});
