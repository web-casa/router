/**
 * Permanent 301 path redirects compiled into `dist/_worker.js` at build time.
 * Keys are normalized without a trailing slash; the worker matches both with and without `/`.
 */
export const REDIRECTS: Record<string, string> = {
  '/en/windows/security/account': '/en/windows/account/local-vs-msa/',
  '/zh/windows/security/account': '/zh/windows/account/local-vs-msa/',
};
