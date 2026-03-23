import type { HomeResponse } from './types';
import { desc, eq, sql } from 'drizzle-orm';
import { db } from '@/libs/DB';
import {
  marketPricesSchema,
  marketsSchema,
  skinsSchema,
  skinVariantsSchema,
} from '@/models/Schema';
import { getHotSkins, getTopGainersByTrend } from './trends-queries';

export const getHomeData = async (): Promise<HomeResponse> => {
  const [trendingSkins, topMoversRaw, hotSkins, topMarkets] = await Promise.all([
    db
      .select({
        slug: skinsSchema.slug,
        fullName: skinsSchema.fullName,
        imageUrl: skinsSchema.image,
        lowestPrice: sql<string | null>`min(${marketPricesSchema.price})`,
        change7d: sql<number | null>`null`,
      })
      .from(skinsSchema)
      .leftJoin(
        skinVariantsSchema,
        eq(skinVariantsSchema.skinId, skinsSchema.id),
      )
      .leftJoin(
        marketPricesSchema,
        eq(marketPricesSchema.variantId, skinVariantsSchema.id),
      )
      .groupBy(skinsSchema.id)
      .limit(8),
    getTopGainersByTrend(8),
    getHotSkins(8),
    db
      .select({
        slug: marketsSchema.slug,
        name: marketsSchema.name,
        feePercent: marketsSchema.feePercent,
      })
      .from(marketsSchema)
      .orderBy(desc(marketsSchema.id))
      .limit(6),
  ]);

  return {
    trendingSkins: trendingSkins.map(row => ({
      slug: row.slug,
      fullName: row.fullName,
      imageUrl: row.imageUrl,
      lowestPrice: row.lowestPrice != null ? Number(row.lowestPrice) : null,
      change7d: row.change7d,
    })),
    cheapestOpportunities: [],
    topMovers: topMoversRaw.map(row => ({
      variantId: row.variantId,
      slug: row.skinSlug,
      fullName: row.fullName,
      direction: row.change7d >= 0 ? 'up' : 'down',
      change7d: row.change7d,
    })),
    hotSkins,
    featuredCollections: [],
    topMarkets: topMarkets.map(row => ({
      slug: row.slug,
      name: row.name,
      feePercent: row.feePercent != null ? Number(row.feePercent) : null,
    })),
    latestArticles: [],
  };
};
