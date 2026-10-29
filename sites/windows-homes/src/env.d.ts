/// <reference types="astro/client" />
/// <reference path="../.astro/types.d.ts" />

import type { StarlightRouteData } from '@astrojs/starlight/route-data';

declare global {
  namespace App {
    interface Locals {
      starlightRoute: StarlightRouteData;
      /** Starlight's UI string lookup, e.g. `t('page.nextLink')`. */
      t: (key: string, options?: Record<string, unknown>) => string;
    }
  }
}
