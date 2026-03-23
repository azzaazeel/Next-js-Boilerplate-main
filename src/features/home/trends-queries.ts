import { asc, desc, eq } from 'drizzle-orm';
import { db } from '@/libs/DB';
import {
  skinsSchema,
  skinVariantsSchema,
  variantTrendsSchema,
} from '@/models/Schema';

/** Row for hot skins / movers UI (numeric fields for display). */
export type HotSkinListItem = {
  variantId: number;
  skinSlug: string;
  fullName: string;
  change7d: number | null;
  hotScore: number | null;
};

export type TopMoverListItem = {
  variantId: number;
  skinSlug: string;
  fullName: string;
  change7d: number;
};

const toNumber = (value: string | null | undefined) => {
  if (value == null) {
    return null;
  }
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};

/**
 * Hot skins by `hot_score` (trend + volume), joined to parent skin.
 * @param limit
 */
export const getHotSkins = async (limit = 8): Promise<HotSkinListItem[]> => {
  const rows = await db
    .select({
      variantId: variantTrendsSchema.variantId,
      skinSlug: skinsSchema.slug,
      fullName: skinsSchema.fullName,
      change7d: variantTrendsSchema.change7d,
      hotScore: variantTrendsSchema.hotScore,
    })
    .from(variantTrendsSchema)
    .innerJoin(
      skinVariantsSchema,
      eq(skinVariantsSchema.id, variantTrendsSchema.variantId),
    )
    .innerJoin(skinsSchema, eq(skinsSchema.id, skinVariantsSchema.skinId))
    .orderBy(desc(variantTrendsSchema.hotScore))
    .limit(limit);

  return rows.map(row => ({
    variantId: row.variantId,
    skinSlug: row.skinSlug,
    fullName: row.fullName,
    change7d: toNumber(row.change7d ?? undefined),
    hotScore: toNumber(row.hotScore ?? undefined),
  }));
};

/**
 * Top 7d gainers for homepage movers strip.
 * @param limit
 */
export const getTopGainersByTrend = async (
  limit = 8,
): Promise<TopMoverListItem[]> => {
  const rows = await db
    .select({
      variantId: variantTrendsSchema.variantId,
      skinSlug: skinsSchema.slug,
      fullName: skinsSchema.fullName,
      change7d: variantTrendsSchema.change7d,
    })
    .from(variantTrendsSchema)
    .innerJoin(
      skinVariantsSchema,
      eq(skinVariantsSchema.id, variantTrendsSchema.variantId),
    )
    .innerJoin(skinsSchema, eq(skinsSchema.id, skinVariantsSchema.skinId))
    .orderBy(desc(variantTrendsSchema.change7d))
    .limit(limit);

  return rows.map(row => ({
    variantId: row.variantId,
    skinSlug: row.skinSlug,
    fullName: row.fullName,
    change7d: Number(row.change7d ?? 0),
  }));
};

/**
 * Worst 7d performers (for balanced movers preview).
 * @param limit
 */
export const getTopLosersByTrend = async (
  limit = 4,
): Promise<TopMoverListItem[]> => {
  const rows = await db
    .select({
      variantId: variantTrendsSchema.variantId,
      skinSlug: skinsSchema.slug,
      fullName: skinsSchema.fullName,
      change7d: variantTrendsSchema.change7d,
    })
    .from(variantTrendsSchema)
    .innerJoin(
      skinVariantsSchema,
      eq(skinVariantsSchema.id, variantTrendsSchema.variantId),
    )
    .innerJoin(skinsSchema, eq(skinsSchema.id, skinVariantsSchema.skinId))
    .orderBy(asc(variantTrendsSchema.change7d))
    .limit(limit);

  return rows.map(row => ({
    variantId: row.variantId,
    skinSlug: row.skinSlug,
    fullName: row.fullName,
    change7d: Number(row.change7d ?? 0),
  }));
};
