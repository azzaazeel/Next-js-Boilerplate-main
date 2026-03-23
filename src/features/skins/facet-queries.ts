import type { AnyPgColumn } from 'drizzle-orm/pg-core';
import type { SkinFacetExclude } from './skin-list-filters';
import type { SkinsSearchParams } from './types';
import { sql } from 'drizzle-orm';
import { db } from '@/libs/DB';
import { skinsSchema } from '@/models/Schema';
import { buildSkinsTableWhere } from './skin-list-filters';

export type FacetRow = { value: string; count: number };

const runFacet = async (
  params: SkinsSearchParams,
  exclude: SkinFacetExclude,
  column: AnyPgColumn,
): Promise<FacetRow[]> => {
  const whereClause = buildSkinsTableWhere(params, exclude);
  const rows = await db
    .select({
      value: column,
      count: sql<number>`cast(count(*) as int)`,
    })
    .from(skinsSchema)
    .where(whereClause)
    .groupBy(column)
    .orderBy(column);

  return rows
    .filter(r => r.value != null && r.value !== '')
    .map(r => ({
      value: r.value as string,
      count: r.count,
    }))
    .slice(0, 24);
};

/**
 * Weapon / rarity / collection counts with current filters minus self-dimension (R13 #1).
 * @param params
 */
export const getSkinsFacets = async (params: SkinsSearchParams) => {
  const [weapons, rarities, collections] = await Promise.all([
    runFacet(params, 'weapon', skinsSchema.weapon),
    runFacet(params, 'rarity', skinsSchema.rarity),
    runFacet(params, 'collection', skinsSchema.collection),
  ]);

  return { weapons, rarities, collections };
};
