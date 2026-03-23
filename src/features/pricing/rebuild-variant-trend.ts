import { asc, eq } from 'drizzle-orm';
import { evaluateAlertsForVariant } from '@/features/account/evaluate-alerts';
import { db } from '@/libs/DB';
import { variantTrendsSchema } from '@/models/Schema';

type DailyAgg = {
  day: string;
  avgPrice: number;
  volumeDay: number;
};

const subDaysFromIsoDate = (isoDay: string, days: number) => {
  const d = new Date(`${isoDay}T12:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
};

const findLatestAtOrBefore = (series: DailyAgg[], dayLimit: string) => {
  const eligible = series.filter(p => p.day <= dayLimit);
  return eligible.length > 0 ? eligible[eligible.length - 1]! : null;
};

/**
 * Rebuilds `variant_trends` from `price_history_daily` (phase 1: nearest day at or before target; gaps allowed).
 * Stores numeric values in DB; format only in UI.
 * @param variantId
 */
export const rebuildVariantTrend = async (variantId: number) => {
  const rows = await db.query.priceHistoryDailySchema.findMany({
    where(fields) {
      return eq(fields.variantId, variantId);
    },
    orderBy(fields) {
      return [asc(fields.date)];
    },
  });

  if (rows.length === 0) {
    return null;
  }

  const byDay = new Map<string, { prices: number[]; volumeDay: number }>();

  for (const row of rows) {
    const day = row.date;
    const price = Number(row.avgPrice);
    if (!Number.isFinite(price)) {
      continue;
    }

    const bucket = byDay.get(day) ?? { prices: [], volumeDay: 0 };
    bucket.prices.push(price);
    bucket.volumeDay += row.salesCount ?? row.volume ?? 0;
    byDay.set(day, bucket);
  }

  const series: DailyAgg[] = [...byDay.entries()]
    .map(([day, bucket]) => ({
      day,
      avgPrice:
        bucket.prices.reduce((sum, p) => sum + p, 0) / bucket.prices.length,
      volumeDay: bucket.volumeDay,
    }))
    .sort((a, b) => a.day.localeCompare(b.day));

  if (series.length === 0) {
    return null;
  }

  const latest = series[series.length - 1]!;
  const current = latest.avgPrice;

  const price1d = findLatestAtOrBefore(series, subDaysFromIsoDate(latest.day, 1));
  const price7d = findLatestAtOrBefore(series, subDaysFromIsoDate(latest.day, 7));
  const price30d = findLatestAtOrBefore(series, subDaysFromIsoDate(latest.day, 30));

  const calcChange = (base: number | undefined) =>
    base != null && base > 0 ? ((current - base) / base) * 100 : 0;

  const change1d = calcChange(price1d?.avgPrice);
  const change7d = calcChange(price7d?.avgPrice);
  const change30d = calcChange(price30d?.avgPrice);

  const volume24h = latest.volumeDay;
  const volume7d = series.slice(-7).reduce((sum, p) => sum + p.volumeDay, 0);

  const momentumScore = change7d * 0.7 + change30d * 0.3;
  const hotScore = change7d * 0.5 + Math.log(volume24h + 1) * 10;

  const asDec = (n: number) => String(n);

  await db
    .insert(variantTrendsSchema)
    .values({
      variantId,
      change1d: asDec(change1d),
      change7d: asDec(change7d),
      change30d: asDec(change30d),
      volume24h,
      volume7d,
      momentumScore: asDec(momentumScore),
      hotScore: asDec(hotScore),
    })
    .onConflictDoUpdate({
      target: variantTrendsSchema.variantId,
      set: {
        change1d: asDec(change1d),
        change7d: asDec(change7d),
        change30d: asDec(change30d),
        volume24h,
        volume7d,
        momentumScore: asDec(momentumScore),
        hotScore: asDec(hotScore),
        updatedAt: new Date(),
      },
    });

  await evaluateAlertsForVariant(variantId);

  return {
    variantId,
    change1d,
    change7d,
    change30d,
    momentumScore,
    hotScore,
  };
};
