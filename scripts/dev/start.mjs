import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
const requireWeb = createRequire(new URL('../../apps/web/package.json', import.meta.url));
const requireLegacy = createRequire(new URL('../../apps/legacy/package.json', import.meta.url));

// A loopback-only gateway. npm run dev opens the portfolio; npm start also
// enables the private résumé editor. Neither gateway is a production service.
const portfolioOnly = process.argv.includes('--portfolio');
const port = Number(process.env.DEV_PORT || (portfolioOnly ? 3000 : 4174));
const legacyPort = Number(process.env.DEV_LEGACY_PORT || 5174);
const webPort = Number(process.env.DEV_WEB_PORT || 3001);
const resumePort = Number(process.env.DEV_RESUME_PORT || 4319);
const hostnames = [`127.0.0.1:${port}`, `localhost:${port}`];
const origins = hostnames.map(host => `http://${host}`);
const menu = await readFile(new URL('./switcher.js', import.meta.url));
const children = [];
let stopping = false;
const isResume = pathname => pathname === '/resume' || pathname.startsWith('/resume/') || pathname.startsWith('/api/');
const isLegacy = pathname => /^(?:\/2019(?:\/|$)|\/projects(?:\/|$)|\/assets\/|\/src\/|\/@vite\/|\/@id\/|\/@fs\/|\/node_modules\/|\/@react-refresh(?:\/|$))/.test(pathname) || ['/logo.png', '/manifest.json', '/awwwards.png'].includes(pathname);
const routes = pathname => isResume(pathname) ? resumePort : isLegacy(pathname) ? legacyPort : webPort;
const valid = req => hostnames.includes(req.headers.host) && (!req.headers.origin || origins.includes(req.headers.origin));
function shutdown(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of children) child.kill('SIGTERM');
  server.close(() => process.exit(code));
  setTimeout(() => process.exit(code), 2000).unref();
}
const server = http.createServer((req, res) => {
  if (!valid(req)) { res.writeHead(403); return res.end('Forbidden'); }
  const url = new URL(req.url, `http://127.0.0.1:${port}`);
  if (portfolioOnly && isResume(url.pathname)) { res.writeHead(404); return res.end('Not found'); }
  if (url.pathname === '/__dev/switcher.js') { res.writeHead(200, {'Content-Type':'text/javascript; charset=utf-8', 'Cache-Control':'no-store'}); return res.end(menu); }
  if (['/projects', '/2019'].includes(url.pathname)) { res.writeHead(308, {Location: `${url.pathname}/${url.search}`}); return res.end(); }
  if (['/legacy', '/legacy/'].includes(url.pathname)) { res.writeHead(308, {Location: `/2019/${url.search}`}); return res.end(); }
  const target = routes(url.pathname);
  let path = req.url;
  if (url.pathname === '/projects/') path = `/projects/index.html${url.search}`;
  if (url.pathname === '/2019/') path = `/index.html${url.search}`;
  const headers = {...req.headers, host:`127.0.0.1:${target}`, 'accept-encoding':'identity'};
  if (headers.origin) headers.origin = `http://127.0.0.1:${target}`;
  const upstream = http.request({host:'127.0.0.1',port:target,path,method:req.method,headers}, response => {
    const type = response.headers['content-type'] || '';
    if (type.includes('text/html') && response.statusCode === 200 && req.method === 'GET') {
      const parts=[]; response.on('data', chunk=>parts.push(chunk)); response.on('end',()=>{
        const body=Buffer.concat(parts).toString('utf8').replace('</head>', `<script defer src="/__dev/switcher.js" data-portfolio-only="${portfolioOnly}"></script></head>`);
        const out={...response.headers, 'content-length':Buffer.byteLength(body), 'cache-control':'no-store'};
        delete out['content-encoding']; delete out['transfer-encoding']; delete out.etag;
        res.writeHead(response.statusCode, out); res.end(body);
      });
    } else { res.writeHead(response.statusCode, response.headers); response.pipe(res); }
  });
  upstream.on('error', () => { if (!res.headersSent) res.writeHead(503, {'Content-Type':'text/plain'}); res.end('Development app is starting or unavailable. Check the terminal.'); });
  req.pipe(upstream);
});
server.on('upgrade', (req, socket, head) => {
  if (!valid(req)) return socket.destroy();
  const pathname = new URL(req.url, `http://127.0.0.1:${port}`).pathname;
  if (portfolioOnly && isResume(pathname)) return socket.destroy();
  const target = String(req.headers['sec-websocket-protocol']).includes('vite-hmr') ? legacyPort : routes(pathname);
  const upstream = net.connect(target, '127.0.0.1', () => {
    const headers = {...req.headers, host:`127.0.0.1:${target}`};
    if (headers.origin) headers.origin=`http://127.0.0.1:${target}`;
    upstream.write(`${req.method} ${req.url} HTTP/${req.httpVersion}\r\n${Object.entries(headers).map(([key,value])=>`${key}: ${value}`).join('\r\n')}\r\n\r\n`);
    if (head.length) upstream.write(head); socket.pipe(upstream).pipe(socket);
  });
  upstream.on('error', () => socket.destroy()); socket.on('error', () => upstream.destroy());
});
server.on('error', error => { console.error(`Development gateway failed: ${error.message}`); shutdown(1); });
server.listen(port, '127.0.0.1', () => {
  const node = process.execPath;
  const specs = [
    ['legacy', [path.join(path.dirname(requireLegacy.resolve('vite/package.json')), 'bin/vite.js'),'--host','127.0.0.1','--port',String(legacyPort),'--strictPort'], {cwd:'apps/legacy'}],
    ['modern', [path.join(path.dirname(requireWeb.resolve('next/package.json')), 'dist/bin/next'),'dev','--hostname','127.0.0.1','--port',String(webPort)], {cwd:'apps/web'}],
    ...(!portfolioOnly ? [['résumé', ['resume-workspace/server.mjs'], {env:{...process.env, RESUME_PORT:String(resumePort)}}]] : []),
  ];
  for (const [name,args,options] of specs) {
    const child=spawn(node,args,{...options,stdio:'inherit'}); children.push(child);
    child.on('error', error=>{console.error(`${name}: ${error.message}`);shutdown(1)});
    child.on('exit', (code,signal)=>{if (!stopping){console.error(`${name} stopped (${signal || code}); stopping workspace.`);shutdown(1)}});
  }
  console.log(`Development workspace: http://127.0.0.1:${port}/`);
});
process.on('SIGINT',()=>shutdown()); process.on('SIGTERM',()=>shutdown());
