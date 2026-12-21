import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('the web workspace requires a locked private registry release of scroll-chart', async () => {
  const manifest = JSON.parse(await readFile('apps/web/package.json', 'utf8'));
  const { packages } = JSON.parse(await readFile('package-lock.json', 'utf8'));
  const name = '@warkentien2/scroll-chart';
  const version = manifest.dependencies[name];
  assert.match(version, /^\d+\.\d+\.\d+$/);
  assert.equal(packages['apps/web'].dependencies[name], version);
  const entry = packages['apps/web/node_modules/' + name] ?? packages['node_modules/' + name];
  assert.equal(entry.version, version);
  const url = new URL(entry.resolved);
  assert.equal(url.origin, 'https://npm.pkg.github.com');
  assert.equal(url.username + url.password + url.search, '');
  assert.match(entry.integrity, /^sha512-[A-Za-z0-9+/]{86}==$/);
});
