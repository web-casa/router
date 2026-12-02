// Cloudflare Pages advanced mode for MCPDev.
// `/` picks a language from Accept-Language (302, so the choice is never cached as permanent);
// `/zh-hans/*` folds into `/zh/*`. Until mcpdev.org serves this site, every response carries
// X-Robots-Tag: noindex. Flip INDEXABLE together with deploy.domainStatus in fleet.config.json;
// `pnpm check:mcp` fails when the two disagree.
const INDEXABLE = false;
// `/{lang}/spec/latest/` → the current revision's guide. Must equal `current` in
// src/data/spec.json; `pnpm check:mcp` fails when they disagree. 302 so the target can move.
const CURRENT_SPEC = '2026-07-28';

/** `zh` for any Chinese preference that outranks English, otherwise `en`. */
function pickLocale(header) {
  const ranked = (header || '')
    .split(',')
    .map((part) => {
      const [tag, ...params] = part.trim().toLowerCase().split(';');
      const q = params.map((p) => p.trim()).find((p) => p.startsWith('q='));
      return { tag, q: q ? Number(q.slice(2)) : 1 };
    })
    .filter((item) => item.tag && item.q > 0)
    .sort((a, b) => b.q - a.q);
  for (const { tag } of ranked) {
    if (tag === 'zh' || tag.startsWith('zh-')) return 'zh';
    if (tag === 'en' || tag.startsWith('en-')) return 'en';
  }
  return 'en';
}

function redirect(location, status, extra = {}) {
  return new Response(null, { status, headers: { location, ...extra } });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/') {
      const locale = pickLocale(request.headers.get('accept-language'));
      return redirect(`${url.origin}/${locale}/${url.search}`, 302, {
        vary: 'Accept-Language',
        'cache-control': 'no-store',
      });
    }
    const latest = url.pathname.match(/^\/(en|zh)\/spec\/latest\/?$/);
    if (latest) {
      return redirect(`${url.origin}/${latest[1]}/spec/${CURRENT_SPEC}/${url.search}`, 302, { 'cache-control': 'no-store' });
    }
    if (url.pathname === '/zh-hans' || url.pathname.startsWith('/zh-hans/')) {
      return redirect(`${url.origin}/zh/${url.pathname.slice('/zh-hans/'.length)}${url.search}`, 301);
    }

    const response = await env.ASSETS.fetch(request);
    if (INDEXABLE) return response;
    const out = new Response(response.body, response);
    out.headers.set('X-Robots-Tag', 'noindex');
    return out;
  },
};
