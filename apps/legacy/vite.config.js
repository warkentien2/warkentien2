import { defineConfig } from 'vite';
import { cp, readdir } from 'node:fs/promises';
import path from 'node:path';

// Keep historical URLs while serving gallery previews without ad-size URL tokens.
function projectPreviewPaths() {
  let config;
  return {
    name: 'project-preview-paths',
    configResolved(resolved) {
      config = resolved;
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        // In the combined workspace, a direct browser visit to Vite must use
        // the public route origin. Otherwise its archive at `/` traps the
        // "current portfolio" link on the old homepage. Proxy traffic and HMR
        // keep using this server; isolated `dev:legacy` remains available.
        const origin = process.env.PORTFOLIO_DEV_ORIGIN;
        if (origin && !request.headers['x-portfolio-dev-gateway'] &&
            ['GET', 'HEAD'].includes(request.method) &&
            request.headers.accept?.includes('text/html')) {
          const url = new URL(request.url, origin);
          response.writeHead(307, {
            Location: `${origin}${url.pathname}${url.search}`,
            'Cache-Control': 'no-store',
          });
          response.end();
          return;
        }
        if (request.url?.startsWith('/projects/')) {
          const url = new URL(request.url, 'http://dev.local');
          if (/^\/projects\/(?:studies\/[1-9]\d*|banners\/300x250_v[1-9]\d*)$/.test(url.pathname)) {
            response.writeHead(308, {Location:`${url.pathname}/${url.search}`});
            response.end();
            return;
          }
          url.pathname = url.pathname.replace(
            /^\/projects\/studies\/([1-9]\d*)\//,
            '/projects/banners/300x250_v$1/',
          );
          // Vite's public-file middleware requires the actual filename. Its
          // default SPA fallback previously hid missing directory indexes.
          if (url.pathname.endsWith('/')) url.pathname += 'index.html';
          request.url = url.pathname + url.search;
        }
        next();
      });
    },
    async closeBundle() {
      if (config.command !== 'build') return;
      const source = path.join(config.publicDir, 'projects/banners');
      const output = path.resolve(config.root, config.build.outDir, 'projects/studies');
      for (const entry of await readdir(source, { withFileTypes: true })) {
        const match = /^300x250_v([1-9]\d*)$/.exec(entry.name);
        if (entry.isDirectory() && match) {
          await cp(path.join(source, entry.name), path.join(output, match[1]), { recursive: true });
        }
      }
    },
  };
}

export default defineConfig({
  // The archive and studies are real HTML entries. Missing URLs must be 404s,
  // just as they are in the assembled static site, rather than an SPA fallback.
  appType: 'mpa',
  base: '/',
  esbuild: { jsx: 'transform' },
  plugins: [projectPreviewPaths()],
});
