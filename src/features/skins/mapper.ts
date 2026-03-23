import type { InferSelectModel } from 'drizzle-orm';
import type { SkinDetailResponse } from './types';
import type {
  collectionsSchema,
  priceHistoryDailySchema,
  seoContentsSchema,
  skinsSchema,
  skinVariantsSchema,
} from '@/models/Schema';

type SkinPageRaw = {
  skin: InferSelectModel<typeof skinsSchema>;
  variants: InferSelectModel<typeof skinVariantsSchema>[];
  prices: {
    variantId: number;
    marketSlug: string;
    marketName: string;
    marketLogo: string | null;
    price: string;
    currency: string;
    volume24h: number | null;
  }[];
  seo: InferSelectModel<typeof seoContentsSchema> | null;
  history: InferSelectModel<typeof priceHistoryDailySchema>[];
  collection?: InferSelectModel<typeof collectionsSchema> | null;
};

type PriceRow = {
  marketSlug: string;
  marketName: string;
  marketLogo: string | null;
  price: string;
  currency: string;
  volume24h: number | null;
};

export const mapSkinPageData = (data: SkinPageRaw | null): {
  skin: SkinDetailResponse['skin'];
  seo: SkinPageRaw['seo'];
  history: SkinPageRaw['history'];
  priceGroups: {
    variant: SkinPageRaw['variants'][number];
    cheapest: PriceRow | null;
    rows: PriceRow[];
  }[];
} | null => {
  if (!data) {
    return null;
  }

  const priceGroups = data.variants.map((variant) => {
    const rows = data.prices.filter(price => price.variantId === variant.id);

    const cheapest = rows.reduce<PriceRow | null>((min, row) => {
      if (!min) {
        return row;
      }

      return Number(row.price) < Number(min.price) ? row : min;
    }, null);

    const sortedRows = [...rows].sort((a, b) => Number(a.price) - Number(b.price));

    return {
      variant,
      cheapest,
      rows: sortedRows,
    };
  });

  return {
    skin: data.skin
      ? {
          id: data.skin.id,
          slug: data.skin.slug,
          name: data.skin.fullName,
          weapon: data.skin.weapon,
          rarity: data.skin.rarity,
          collection: data.collection?.name ?? data.skin.collection ?? null,
          collectionSlug: data.collection?.slug ?? null,
          imageUrl: data.skin.image,
        }
      : null,
    seo: data.seo,
    history: data.history,
    priceGroups,
  };
};
