import { and, asc, eq, gte, sql } from 'drizzle-orm';
import { db } from '@/libs/DB';
import { priceHistoryDailySchema } from '@/models/Schema';

/** One point per calendar day for charts (`date` column is `date`, not `timestamp`). */
export type VariantHistoryPoint = {
  day: string;
  avgPrice: string;
};

/**
 * Returns daily price history for a variant.
 * @param variantId
 * @param options
 * @param options.days
 * @param options.marketId - `average` (default) = mean `avg_price` across markets per day; a number = single market.
 */
export const getVariantHistory = async (
  variantId: number,
  options: {
    days?: number;
    marketId?: number | 'average';
  } = {},
): Promise<VariantHistoryPoint[]> => {
  const days = options.days ?? 30;
  const from = new Date();
  from.setDate(from.getDate() - days);
  const fromStr = from.toISOString().slice(0, 10);

  const mode = options.marketId ?? 'average';

  if (mode === 'average') {
    return db
      .select({
        day: priceHistoryDailySchema.date,
        avgPrice: sql<string>`(avg(${priceHistoryDailySchema.avgPrice}))::text`,
      })
      .from(priceHistoryDailySchema)
      .where(
        and(
          eq(priceHistoryDailySchema.variantId, variantId),
          gte(priceHistoryDailySchema.date, fromStr),
        ),
      )
      .groupBy(priceHistoryDailySchema.date)
      .orderBy(asc(priceHistoryDailySchema.date));
  }

  return db
    .select({
      day: priceHistoryDailySchema.date,
      avgPrice: priceHistoryDailySchema.avgPrice,
    })
    .from(priceHistoryDailySchema)
    .where(
      and(
        eq(priceHistoryDailySchema.variantId, variantId),
        eq(priceHistoryDailySchema.marketId, mode),
        gte(priceHistoryDailySchema.date, fromStr),
      ),
    )
    .orderBy(asc(priceHistoryDailySchema.date));
};
