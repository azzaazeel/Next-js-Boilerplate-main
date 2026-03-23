import { eq, inArray } from 'drizzle-orm';
import { db } from '@/libs/DB';
import {
  marketsSchema,
  variantAggregatesSchema,
  variantMarketSnapshotsSchema,
} from '@/models/Schema';

export const getSkinDetailWithCompare = async (slug: string) => {
  const skin = await db.query.skinsSchema.findFirst({
    where(fields) {
      return eq(fields.slug, slug);
    },
  });

  if (!skin) {
    return null;
  }

  const variants = await db.query.skinVariantsSchema.findMany({
    where(fields) {
      return eq(fields.skinId, skin.id);
    },
  });

  const variantIds = variants.map(variant => variant.id);

  if (variantIds.length === 0) {
    return {
      skin,
      variants,
      aggregates: [],
      snapshots: [],
    };
  }

  const [aggregates, snapshots] = await Promise.all([
    db
      .select()
      .from(variantAggregatesSchema)
      .where(inArray(variantAggregatesSchema.variantId, variantIds)),
    db
      .select({
        variantId: variantMarketSnapshotsSchema.variantId,
        marketId: variantMarketSnapshotsSchema.marketId,
        price: variantMarketSnapshotsSchema.price,
        currency: variantMarketSnapshotsSchema.currency,
        volume24h: variantMarketSnapshotsSchema.volume24h,
        liquidityScore: variantMarketSnapshotsSchema.liquidityScore,
        marketName: marketsSchema.name,
        marketSlug: marketsSchema.slug,
        logoUrl: marketsSchema.logo,
      })
      .from(variantMarketSnapshotsSchema)
      .innerJoin(
        marketsSchema,
        eq(marketsSchema.id, variantMarketSnapshotsSchema.marketId),
      )
      .where(inArray(variantMarketSnapshotsSchema.variantId, variantIds)),
  ]);

  return {
    skin,
    variants,
    aggregates,
    snapshots,
  };
};
