/** R13 badge keys; labels come from i18n on the page. */
export type SkinBadge = 'rising' | 'falling' | 'high_spread' | 'hot';

export type SkinListItem = {
  id: number;
  slug: string;
  name: string;
  weapon: string;
  rarity: string;
  collection: string | null;
  imageUrl: string | null;
  priceHint: string | null;
  volume24h: number | null;
  bestVariantName: string | null;
  change7dMax: string | null;
  spreadMax: string | null;
  hotMax: string | null;
  sumVolume24h: number | null;
  badges: SkinBadge[];
};

export type SkinDetail = {
  id: number;
  slug: string;
  name: string;
  weapon: string;
  rarity: string;
  collection: string | null;
  collectionSlug?: string | null;
  imageUrl: string | null;
};

export type SkinPriceRow = {
  marketSlug: string;
  marketName: string;
  marketLogo: string | null;
  price: string;
  currency: string;
};

export type SkinDetailResponse = {
  skin: SkinDetail | null;
  prices: SkinPriceRow[];
};

export type SkinsSearchParams = {
  q?: string;
  weapon?: string;
  rarity?: string;
  collection?: string;
  exterior?: string;
  stattrak?: string;
  souvenir?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?:
    | 'updated'
    | 'price_asc'
    | 'price_desc'
    | 'volume_desc'
    | 'gain_7d_desc'
    | 'loss_7d_asc'
    | 'spread_desc'
    | 'hot_desc';
  page?: string;
};
