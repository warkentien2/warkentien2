import { existsSync } from 'node:fs';
import type { NextConfig } from 'next';

// Public checkouts have the same dataset and table without needing a package token.
// Resolve the client entry at build time so no browser ever contacts a registry.
const live = ['.', '../..'].some(root => existsSync(`${root}/node_modules/@warkentien2/scroll-chart/index.js`));
if (!live && process.env.PORTFOLIO_REQUIRE_CHART === '1') {
  throw new Error('Missing the private chart package. See docs/deployment.md.');
}

const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  typescript: { tsconfigPath: live ? 'tsconfig.chart.json' : 'tsconfig.json' },
};
export default config;
