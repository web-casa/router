import { defineRouteMiddleware } from '@astrojs/starlight/route-data';

/**
 * Splash pages (home and the ISO finder) use the splash template for their wide layout,
 * but in the WinUI shell they keep the NavigationView (and drop "On this page").
 */
const SPLASH_WITH_SIDEBAR = new Set(['en', 'zh', 'en/downloads/get', 'zh/downloads/get']);

export const onRequest = defineRouteMiddleware((context) => {
  const route = context.locals.starlightRoute;
  if (route.entry.data.template === 'splash' && SPLASH_WITH_SIDEBAR.has(route.id)) {
    route.hasSidebar = true;
    route.toc = undefined;
  }
});
