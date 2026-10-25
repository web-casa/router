// Cloudflare Pages advanced mode: normalize legacy hosts, then serve assets.
// Keep the apex as the only canonical host; preview hostnames stay previewable.
const APEX = 'https://router.homes';
const PREVIEW_HOST = 'preview.router-homes.pages.dev';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const host = url.hostname.toLowerCase();
    const isLegacyHost =
      host === 'www.router.homes' ||
      host === 'router-homes.pages.dev' ||
      (host.endsWith('.router-homes.pages.dev') && host !== PREVIEW_HOST);

    if (isLegacyHost) {
      let path = url.pathname;
      if (path === '/') path = '/en/';
      // Collapse the legacy /zh-hans alias in the same hop.
      if (path === '/zh-hans' || path.startsWith('/zh-hans/')) {
        path = `/zh/${path.slice('/zh-hans/'.length)}`;
      }
      return Response.redirect(`${APEX}${path}${url.search}`, 301);
    }

    return env.ASSETS.fetch(request);
  },
};
