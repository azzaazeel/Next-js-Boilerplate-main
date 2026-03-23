import { eq } from 'drizzle-orm';
import { evaluateAlertsForVariant } from '@/features/account/evaluate-alerts';
import { db } from '@/libs/DB';
import { variantAggregatesSchema } from '@/models/Schema';

/**
 * Rebuilds aggregate pricing metrics for a single variant based on latest snapshots.
 * @param variantId
 */
export const rebuildVariantAggregate = async (variantId: number) => {
  const snapshots = await db.query.variantMarketSnapshotsSchema.findMany({
    where(fields) {
      return eq(fields.variantId, variantId);
    },
  });

  if (!snapshots.length) {
    return null;
  }

  const prices = snapshots
    .map(row => Number(row.price))
    .filter(value => Number.isFinite(value));

  if (!prices.length) {
    return null;
  }

  const lowest = Math.min(...prices);
  const highest = Math.max(...prices);
  const avg = prices.reduce((sum, value) => sum + value, 0) / prices.length;

  const lowestRow
    = snapshots.find(row => Number(row.price) === lowest) ?? snapshots[0] ?? null;
  const highestRow
    = snapshots.find(row => Number(row.price) === highest) ?? snapshots[0] ?? null;

  const spreadPercent = lowest > 0 ? ((highest - lowest) / lowest) * 100 : 0;

  const totalVolume24h = snapshots.reduce(
    (sum, row) => sum + (row.volume24h ?? 0),
    0,
  );

  const dec = (n: number) => String(n);

  await db
    .insert(variantAggregatesSchema)
    .values({
      variantId,
      lowestPrice: dec(lowest),
      highestPrice: dec(highest),
      avgPrice: dec(avg),
      lowestMarketId: lowestRow?.marketId ?? null,
      highestMarketId: highestRow?.marketId ?? null,
      spreadPercent: dec(spreadPercent),
      totalVolume24h,
    })
    .onConflictDoUpdate({
      target: variantAggregatesSchema.variantId,
      set: {
        lowestPrice: dec(lowest),
        highestPrice: dec(highest),
        avgPrice: dec(avg),
        lowestMarketId: lowestRow?.marketId ?? null,
        highestMarketId: highestRow?.marketId ?? null,
        spreadPercent: dec(spreadPercent),
        totalVolume24h,
      },
    });

  await evaluateAlertsForVariant(variantId);

  return {
    variantId,
    lowest,
    highest,
    avg,
    spreadPercent,
    totalVolume24h,
  };
};
