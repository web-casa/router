/** Pick a localized string from a small dictionary. Locale keys are Starlight locale codes. */
export function pick<T>(locale: string, dict: Record<string, T>): T {
  return dict[locale] ?? dict.en ?? Object.values(dict)[0];
}

/**
 * Starlight route ids include the locale (`en/windows/start/versions`).
 * Return the product area, or null for home/lab/about pages.
 */
export const productOf = (
  id: string | undefined,
): 'windows' | 'server' | 'hardware' | null => {
  if (!id) return null;
  const parts = id.split('/').filter(Boolean);
  const first = parts[0] === 'en' || parts[0] === 'zh' ? parts[1] : parts[0];
  for (const product of ['windows', 'server', 'hardware'] as const) {
    if (first === product) return product;
  }
  return null;
};

export const localeBase = (locale: string) => `/${locale}`;
