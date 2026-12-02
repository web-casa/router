/** Pick a localized string from a small dictionary. Locale keys are Starlight locale codes. */
export function pick<T>(locale: string, dict: Record<string, T>): T {
  return dict[locale] ?? dict.en ?? Object.values(dict)[0];
}
