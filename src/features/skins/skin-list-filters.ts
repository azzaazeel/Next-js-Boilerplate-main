import type { SQL } from 'drizzle-orm';
import type { SkinsSearchParams } from './types';
import { and, eq, ilike } from 'drizzle-orm';
import { skinsSchema } from '@/models/Schema';

export type SkinFacetExclude = 'weapon' | 'rarity' | 'collection';

/**
 * WHERE on `skins` only for list + facet counts (P13 facets phase 1).
 * @param params
 * @param exclude
 */
export const buildSkinsTableWhere = (
  params: SkinsSearchParams,
  exclude?: SkinFacetExclude,
): SQL | undefined => {
  const parts: SQL[] = [];

  if (params.q) {
    parts.push(ilike(skinsSchema.fullName, `%${params.q}%`));
  }

  if (params.weapon && exclude !== 'weapon') {
    parts.push(eq(skinsSchema.weapon, params.weapon));
  }

  if (params.rarity && exclude !== 'rarity') {
    parts.push(eq(skinsSchema.rarity, params.rarity));
  }

  if (params.collection && exclude !== 'collection') {
    parts.push(eq(skinsSchema.collection, params.collection));
  }

  if (parts.length === 0) {
    return undefined;
  }

  return parts.length === 1 ? parts[0]! : and(...parts);
};
