import http from 'node:http';
import { promisify } from 'node:util';
import compression from 'compression';
import handler from 'serve-handler';
import { browserAddress } from './browser-settings.mjs';

const { port, baseURL } = browserAddress();
const compress = promisify(compression());
// Use serve's static handler directly: its CLI probes network interfaces even
// for an explicit loopback address, which some isolated executors disallow.
const server = http.createServer(async (request, response) => {
  try {
    await compress(request, response);
    await handler(request, response, { public: 'dist', etag: true });
  } catch (error) {
    console.error(error);
    if (!response.headersSent) response.writeHead(500);
    response.end('Preview could not serve this request.');
  }
});

server.on('error', (error) => {
  console.error(`Preview failed: ${error.message}`);
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () => console.log(`Portfolio preview: ${baseURL}`));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close());
