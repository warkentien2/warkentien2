import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

function allowedAnalyticsOrigin(value) {
  if (!value) return '';
  const url = new URL(value);
  if (
    url.protocol !== 'https:' || url.origin !== value || url.port ||
    !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.goatcounter\.com$/.test(url.hostname)
  ) {
    throw new Error('Analytics CSP origin must be one exact HTTPS GoatCounter site origin.');
  }
  return url.origin;
}

/**
 * The input is trusted Next static-export HTML, not user-authored HTML.
 * Hash the exact emitted inline bytes, including Next's hydration payloads.
 * A meta policy works on GitHub Pages without a runtime or fake _headers file.
 * It cannot set frame-ancestors, HSTS, X-Frame-Options or nosniff HTTP headers.
 */
export function secureModernHtml(html, { analyticsOrigin = '' } = {}) {
  const origin = allowedAnalyticsOrigin(analyticsOrigin);
  const clean = html.replace(/<meta\b[^>]*\bdata-portfolio-security="(?:csp|referrer)"[^>]*>/gi, '');
  const hashes = new Set();
  for (const [, attributes, source] of clean.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    if (/\bsrc\s*=/i.test(attributes) || !source) continue;
    hashes.add(`'sha256-${createHash('sha256').update(source).digest('base64')}'`);
  }
  const policy = [
    "default-src 'self'",
    `script-src 'self'${hashes.size ? ` ${[...hashes].join(' ')}` : ''}`,
    // React's inline style props and palette tokens need style attributes.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    `connect-src 'self'${origin ? ` ${origin}` : ''}`,
    "frame-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
    'upgrade-insecure-requests',
  ].join('; ');
  const tags = `<meta http-equiv="Content-Security-Policy" content="${policy}" data-portfolio-security="csp"><meta name="referrer" content="no-referrer" data-portfolio-security="referrer">`;
  // Keep the encoding declaration first, then enforce policy before any script
  // or preload. Next always emits a real head in its static documents.
  const head = /(<head\b[^>]*>)(\s*<meta\b[^>]*\bcharset=(?:"[^"]*"|'[^']*'|[^\s>]+)[^>]*>)?/i;
  if (!head.test(clean)) throw new Error('Modern HTML is missing its head element.');
  return clean.replace(head, (_, open, charset = '') => open + charset + tags);
}

async function htmlFiles(directory, prefix = '') {
  const files = [];
  for (const entry of await readdir(path.join(directory, prefix), { withFileTypes: true })) {
    const relative = path.join(prefix, entry.name);
    if (entry.isDirectory()) files.push(...await htmlFiles(directory, relative));
    else if (entry.isFile() && entry.name.endsWith('.html')) files.push(relative);
  }
  return files;
}

/** Harden only documents from the modern export; preserve every legacy byte. */
export async function hardenModernHtml({
  modernDir = 'apps/web/out',
  outputDir = 'dist',
  analyticsOrigin = '',
} = {}) {
  allowedAnalyticsOrigin(analyticsOrigin);
  for (const relative of await htmlFiles(modernDir)) {
    const file = path.join(outputDir, relative);
    const html = await readFile(file, 'utf8');
    await writeFile(file, secureModernHtml(html, { analyticsOrigin }));
  }
}
