import { defineRouteMiddleware } from '@astrojs/starlight/route-data';

/**
 * The home pages use the splash template for their wide layout, but in the WinUI shell every page
 * keeps the NavigationView, so give them the sidebar back (and no "On this page").
 */
export const onRequest = defineRouteMiddleware((context) => {
  const route = context.locals.starlightRoute;
  if (route.entry.data.template === 'splash' && (route.id === 'en' || route.id === 'zh')) {
    route.hasSidebar = true;
    route.toc = undefined;
  }
});
