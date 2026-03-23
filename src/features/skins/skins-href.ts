import type { SkinsSearchParams } from './types';

const PARAM_KEYS: (keyof SkinsSearchParams)[] = [
  'q',
  'weapon',
  'rarity',
  'collection',
  'exterior',
  'stattrak',
  'souvenir',
  'minPrice',
  'maxPrice',
  'sort',
  'page',
];

/**
 * Builds `/skins` URL with merged query params (omit empty to clear filters).
 * @param base
 * @param patch
 */
export const buildSkinsHref = (
  base: SkinsSearchParams,
  patch: Partial<SkinsSearchParams>,
): string => {
  const merged: Record<string, string | undefined> = { ...base };
  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined || value === '') {
      delete merged[key];
    } else {
      merged[key] = value;
    }
  }

  const sp = new URLSearchParams();

  for (const key of PARAM_KEYS) {
    const v = merged[key as keyof SkinsSearchParams];
    if (v != null && v !== '') {
      sp.set(key, String(v));
    }
  }

  const qs = sp.toString();
  return qs ? `/skins?${qs}` : '/skins';
};
