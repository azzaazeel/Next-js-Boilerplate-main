import { and, eq, inArray, or, sql } from 'drizzle-orm';
import { db } from '@/libs/DB';
import {
  skinsSchema,
  skinVariantsSchema,
  userWatchlistItemsSchema,
  variantAggregatesSchema,
  variantTrendsSchema,
} from '@/models/Schema';

export type WatchlistListRow = {
  id: number;
  entityType: 'skin' | 'variant';
  entitySlug: string;
  title: string;
  href: string;
  lowestPrice: string | null;
  spreadPercent: string | null;
  change7d: string | null;
};

export const getWatchlistMembership = async (
  userId: string,
  skinSlug: string,
  variantSlugs: string[],
) => {
  const variantCondition
    = variantSlugs.length === 0
      ? null
      : and(
          eq(userWatchlistItemsSchema.entityType, 'variant'),
          inArray(userWatchlistItemsSchema.entitySlug, variantSlugs),
        );

  const rows = await db
    .select({
      entityType: userWatchlistItemsSchema.entityType,
      entitySlug: userWatchlistItemsSchema.entitySlug,
    })
    .from(userWatchlistItemsSchema)
    .where(
      and(
        eq(userWatchlistItemsSchema.userId, userId),
        variantCondition
          ? or(
              and(
                eq(userWatchlistItemsSchema.entityType, 'skin'),
                eq(userWatchlistItemsSchema.entitySlug, skinSlug),
              ),
              variantCondition,
            )
          : and(
              eq(userWatchlistItemsSchema.entityType, 'skin'),
              eq(userWatchlistItemsSchema.entitySlug, skinSlug),
            ),
      ),
    );

  const skinWatched = rows.some(
    r => r.entityType === 'skin' && r.entitySlug === skinSlug,
  );
  const variantWatched = new Map<string, boolean>();
  for (const s of variantSlugs) {
    variantWatched.set(
      s,
      rows.some(r => r.entityType === 'variant' && r.entitySlug === s),
    );
  }

  return { skinWatched, variantWatched };
};

export const hasWatchlistItem = async (
  userId: string,
  entityType: 'skin' | 'variant',
  entitySlug: string,
) => {
  const rows = await db
    .select({ id: userWatchlistItemsSchema.id })
    .from(userWatchlistItemsSchema)
    .where(
      and(
        eq(userWatchlistItemsSchema.userId, userId),
        eq(userWatchlistItemsSchema.entityType, entityType),
        eq(userWatchlistItemsSchema.entitySlug, entitySlug),
      ),
    )
    .limit(1);

  return rows.length > 0;
};

export const listWatchlistForUser = async (userId: string): Promise<WatchlistListRow[]> => {
  const items = await db
    .select()
    .from(userWatchlistItemsSchema)
    .where(eq(userWatchlistItemsSchema.userId, userId))
    .orderBy(sql`${userWatchlistItemsSchema.createdAt} desc`);

  const variantSlugs = items
    .filter(i => i.entityType === 'variant')
    .map(i => i.entitySlug);
  const skinSlugs = items.filter(i => i.entityType === 'skin').map(i => i.entitySlug);

  const variantsData
    = variantSlugs.length === 0
      ? []
      : await db
          .select({
            variantId: skinVariantsSchema.id,
            variantSlug: skinVariantsSchema.variantSlug,
            displayName: skinVariantsSchema.displayName,
            skinSlug: skinsSchema.slug,
            lowestPrice: variantAggregatesSchema.lowestPrice,
            spreadPercent: variantAggregatesSchema.spreadPercent,
            change7d: variantTrendsSchema.change7d,
          })
          .from(skinVariantsSchema)
          .innerJoin(skinsSchema, eq(skinsSchema.id, skinVariantsSchema.skinId))
          .leftJoin(
            variantAggregatesSchema,
            eq(variantAggregatesSchema.variantId, skinVariantsSchema.id),
          )
          .leftJoin(
            variantTrendsSchema,
            eq(variantTrendsSchema.variantId, skinVariantsSchema.id),
          )
          .where(inArray(skinVariantsSchema.variantSlug, variantSlugs));

  const skinsData
    = skinSlugs.length === 0
      ? []
      : await db
          .select({
            slug: skinsSchema.slug,
            fullName: skinsSchema.fullName,
            minLowest: sql<string | null>`min(cast(${variantAggregatesSchema.lowestPrice} as numeric))`,
            maxSpread: sql<string | null>`max(cast(${variantAggregatesSchema.spreadPercent} as numeric))`,
            maxCh7: sql<string | null>`max(cast(${variantTrendsSchema.change7d} as numeric))`,
          })
          .from(skinsSchema)
          .leftJoin(skinVariantsSchema, eq(skinVariantsSchema.skinId, skinsSchema.id))
          .leftJoin(
            variantAggregatesSchema,
            eq(variantAggregatesSchema.variantId, skinVariantsSchema.id),
          )
          .leftJoin(
            variantTrendsSchema,
            eq(variantTrendsSchema.variantId, skinVariantsSchema.id),
          )
          .where(inArray(skinsSchema.slug, skinSlugs))
          .groupBy(skinsSchema.id);

  const variantMap = new Map(
    variantsData.map(v => [
      v.variantSlug,
      {
        title: v.displayName,
        href: `/skins/${v.skinSlug}#skin-variant-${v.variantId}`,
        lowestPrice: v.lowestPrice?.toString() ?? null,
        spreadPercent: v.spreadPercent?.toString() ?? null,
        change7d: v.change7d?.toString() ?? null,
      },
    ]),
  );

  const skinMap = new Map(
    skinsData.map(s => [
      s.slug,
      {
        title: s.fullName,
        href: `/skins/${s.slug}`,
        lowestPrice: s.minLowest,
        spreadPercent: s.maxSpread,
        change7d: s.maxCh7,
      },
    ]),
  );

  return items.map((row): WatchlistListRow => {
    if (row.entityType === 'variant') {
      const v = variantMap.get(row.entitySlug);
      return {
        id: row.id,
        entityType: 'variant',
        entitySlug: row.entitySlug,
        title: v?.title ?? row.entitySlug,
        href: v?.href ?? `/skins`,
        lowestPrice: v?.lowestPrice ?? null,
        spreadPercent: v?.spreadPercent ?? null,
        change7d: v?.change7d ?? null,
      };
    }

    const s = skinMap.get(row.entitySlug);
    return {
      id: row.id,
      entityType: 'skin',
      entitySlug: row.entitySlug,
      title: s?.title ?? row.entitySlug,
      href: s?.href ?? `/skins`,
      lowestPrice: s?.lowestPrice ?? null,
      spreadPercent: s?.spreadPercent ?? null,
      change7d: s?.change7d ?? null,
    };
  });
};
