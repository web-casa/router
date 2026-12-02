/// <reference types="astro/client" />
/// <reference path="../.astro/types.d.ts" />

import type { StarlightRouteData } from '@astrojs/starlight/route-data';

declare global {
  namespace App {
    interface Locals {
      starlightRoute: StarlightRouteData;
      t: ((key: string) => string) & { all: () => Record<string, string> };
    }
  }
}
