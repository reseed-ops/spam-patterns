// The one approved exception to the no-tracking posture: the GA4 tag
// G-Y349HX1TB2 (owner-approved, Dec 2026). Tests that enforce "no third-party
// script", "no inline script", "no analytics" and the exact CSP carve out
// exactly these bytes and nothing else, so any other tag, vendor, inline
// script or CSP source still fails.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

export const GA4_ID = 'G-Y349HX1TB2';
/** The only third-party script URL any page may load. */
export const GTAG_SRC = `https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`;
/** The only inline script any page may carry, byte for byte. */
export const GTAG_INLINE_BODY = `
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', '${GA4_ID}');
`;
export const GTAG_INLINE_HASH = 'sha256-1ja+GEjHODPSi0OlGLuS0O5T1qCxrWjJGMNypltIYGQ=';
assert.equal(`sha256-${createHash('sha256').update(GTAG_INLINE_BODY).digest('base64')}`, GTAG_INLINE_HASH, 'the CSP hash is the hash of the gtag config script');
/** The approved block as emitted in <head> (and as written in src/html.ts). */
export const GA4_BLOCK = `<script async src="${GTAG_SRC}"></script>\n<script>${GTAG_INLINE_BODY}</script>`;

/** The approved CSP directives that name a third party or a hash. */
export const SCRIPT_SRC = `script-src 'self' 'wasm-unsafe-eval' https://www.googletagmanager.com '${GTAG_INLINE_HASH}'`;
export const CONNECT_SRC = "connect-src 'self' https://www.google-analytics.com https://analytics.google.com https://*.google-analytics.com";
/** The full approved CSP: self only everywhere except the GA4 script and beacon sources above. */
export const APPROVED_CSP = [
  "default-src 'none'",
  SCRIPT_SRC,
  "style-src 'self'",
  "img-src 'self'",
  "font-src 'self'",
  CONNECT_SRC,
  "worker-src 'self'",
  "manifest-src 'self'",
  "form-action 'self'",
  "base-uri 'none'",
  "frame-ancestors 'none'",
].join('; ');

/** A page with the approved GA4 block removed. Fails unless the block is present exactly once, in <head>. */
export function withoutGa4(html: string, where = 'page'): string {
  const parts = html.split(GA4_BLOCK);
  assert.equal(parts.length, 2, `${where}: the approved GA4 block appears exactly once`);
  assert.ok(parts[0]!.includes('<head>') && !parts[0]!.includes('</head>') && parts[1]!.includes('</head>'), `${where}: the GA4 block is in <head>`);
  return parts.join('');
}

/** Source text with the approved GA4 block and CSP directives removed (each at most once), for the tracker scans. */
export function sourceWithoutGa4(text: string): string {
  return text.replace(GA4_BLOCK, '').replace(SCRIPT_SRC, '').replace(CONNECT_SRC, '');
}

/**
 * Browser tests serve an empty stand-in for gtag.js at its exact URL, so they
 * never load Google's live script, never send hits to the production GA4
 * property, and stay deterministic offline. Nothing else is intercepted: any
 * other third-party request still reaches the tests' own checks.
 */
export async function stubGtag(context: { route: (url: (u: URL) => boolean, handler: (route: any) => unknown) => Promise<void> }): Promise<void> {
  await context.route((u) => u.href === GTAG_SRC, (route) => route.fulfill({ status: 200, contentType: 'text/javascript', body: '' }));
}

/** Make every context the browser opens serve the gtag.js stand-in (see stubGtag). */
export function stubGtagIn<B extends { newContext: (...args: any[]) => Promise<any> }>(browser: B): B {
  const newContext = browser.newContext.bind(browser);
  browser.newContext = async (...args: any[]) => {
    const context = await newContext(...args);
    await stubGtag(context);
    return context;
  };
  return browser;
}
