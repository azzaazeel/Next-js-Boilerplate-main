import type { MarketsSearchParams } from './types';

const KEYS: (keyof MarketsSearchParams)[] = [
  'q',
  'type',
  'crypto',
  'instantSell',
  'sort',
  'view',
  'page',
];

/**
 * Builds `/markets` URL with merged query params.
 * @param base
 * @param patch
 */
export const buildMarketsHref = (
  base: MarketsSearchParams,
  patch: Partial<MarketsSearchParams>,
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
  for (const key of KEYS) {
    const v = merged[key];
    if (v != null && v !== '') {
      sp.set(key, v);
    }
  }

  const qs = sp.toString();
  return qs ? `/markets?${qs}` : '/markets';
};
