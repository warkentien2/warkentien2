import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { once } from 'node:events';

test('loopback preview preserves static routes, caching, compression and range requests', async () => {
  const reservation = http.createServer();
  reservation.listen(0, '127.0.0.1');
  await once(reservation, 'listening');
  const { port } = reservation.address();
  await new Promise(resolve => reservation.close(resolve));
  const base = `http://127.0.0.1:${port}`;
  const server = spawn(process.execPath, ['scripts/preview.mjs'], {
    env: { ...process.env, PORTFOLIO_PORT: String(port) },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let logs = '';
  server.stdout.on('data', data => { logs += data; });
  server.stderr.on('data', data => { logs += data; });
  try {
    const deadline = Date.now() + 10000;
    while (true) {
      try { if ((await fetch(base)).ok) break; } catch {}
      if (server.exitCode !== null || Date.now() > deadline) throw new Error(`Preview failed to start: ${logs}`);
      await new Promise(resolve => setTimeout(resolve, 50));
    }
    const page = await fetch(`${base}/en/work/`, { headers: { 'accept-encoding': 'gzip' } });
    assert.equal(page.status, 200);
    assert.match(page.headers.get('content-type'), /text\/html/);
    assert.equal(page.headers.get('content-encoding'), 'gzip');
    assert.match(await page.text(), /<h1[ >]/);
    const etag = page.headers.get('etag');
    assert.ok(etag);
    assert.equal((await fetch(`${base}/en/work/`, { headers: { 'if-none-match': etag } })).status, 304);
    const head = await fetch(`${base}/en/work/`, { method: 'HEAD' });
    assert.equal(head.status, 200);
    assert.equal(head.headers.get('etag'), etag);
    assert.equal(await head.text(), '');
    const range = await fetch(`${base}/fonts/syne.woff2`, { headers: { range: 'bytes=0-31' } });
    assert.equal(range.status, 206);
    assert.match(range.headers.get('content-range'), /^bytes 0-31\//);
    assert.equal((await range.arrayBuffer()).byteLength, 32);
    assert.equal((await fetch(`${base}/2019/`)).status, 200);
    for (const route of ['/2019', '/projects', '/en/work']) {
      const redirect = await fetch(base + route, { redirect: 'manual' });
      assert.equal(redirect.status, 301, route);
      assert.equal(redirect.headers.get('location'), `${route}/`, route);
    }
    const applicationLink = await fetch(`${base}/me?source=application`, {redirect:'manual'});
    assert.equal(applicationLink.status, 301);
    assert.equal(applicationLink.headers.get('location'), '/me/?source=application');
    const domainFile = await fetch(`${base}/CNAME`, {redirect:'manual'});
    assert.equal(domainFile.status, 200, 'Extensionless static files remain files');
    assert.match(await domainFile.text(), /warkentien2\.com/);
    assert.equal((await fetch(`${base}/fonts/`)).status, 404, 'Asset directories do not become preview-only pages');
    assert.equal((await fetch(`${base}/projects/studies/3/`)).status, 200);
    assert.equal((await fetch(`${base}/missing-preview-page/`)).status, 404);
  } finally {
    server.kill('SIGTERM');
    if (server.exitCode === null) await once(server, 'exit');
  }
});
