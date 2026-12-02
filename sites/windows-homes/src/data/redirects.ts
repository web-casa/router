/**
 * Permanent 301 path redirects compiled into `dist/_worker.js` at build time.
 * Keys are normalized without a trailing slash; the worker matches both with and without `/`.
 */
export const REDIRECTS: Record<string, string> = {};
