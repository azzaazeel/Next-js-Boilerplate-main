import type { InferSelectModel } from 'drizzle-orm';
import type {
  skinsSchema,
  skinVariantsSchema,
  variantAggregatesSchema,
} from '@/models/Schema';
import { getSkinDetailWithCompare } from './detail-queries';

type SnapshotRow = {
  variantId: number;
  marketId: number;
  price: unknown;
  currency: string | null;
  volume24h: number | null;
  liquidityScore: number | null;
  marketName: string | null;
  marketSlug: string | null;
  logoUrl: string | null;
};

type CompareGroup = {
  variant: InferSelectModel<typeof skinVariantsSchema>;
  aggregate: InferSelectModel<typeof variantAggregatesSchema> | null;
  rows: {
    marketName: string | null;
    marketSlug: string | null;
    logoUrl: string | null;
    price: string;
    currency: string;
    volume24h: number | null;
    liquidityScore: number | null;
  }[];
};

export type SkinCompareViewModel = {
  skin: InferSelectModel<typeof skinsSchema>;
  groups: CompareGroup[];
};

export const mapSkinCompareData = async (
  slug: string,
): Promise<SkinCompareViewModel | null> => {
  const data = await getSkinDetailWithCompare(slug);

  if (!data) {
    return null;
  }

  const groups: CompareGroup[] = data.variants.map((variant) => {
    const aggregate
      = data.aggregates.find(item => item.variantId === variant.id) ?? null;

    const snapshotRows = data.snapshots.filter(
      (item: SnapshotRow) => item.variantId === variant.id,
    );

    const rows = snapshotRows
      .map(row => ({
        marketName: row.marketName,
        marketSlug: row.marketSlug,
        logoUrl: row.logoUrl,
        price: row.price?.toString() ?? '-',
        currency: row.currency ?? 'USD',
        volume24h: row.volume24h,
        liquidityScore: row.liquidityScore,
      }))
      .sort((a, b) => Number(a.price) - Number(b.price));

    return {
      variant,
      aggregate,
      rows,
    };
  });

  return {
    skin: data.skin,
    groups,
  };
};
