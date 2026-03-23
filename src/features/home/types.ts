export type HomeTrendingSkin = {
  slug: string;
  fullName: string;
  imageUrl: string | null;
  lowestPrice: number | null;
  change7d: number | null;
};

export type HomeCheapestOpportunity = {
  variantSlug: string;
  marketA: string;
  marketB: string;
  priceGapPercent: number;
};

export type HomeTopMover = {
  variantId: number;
  slug: string;
  fullName: string;
  direction: 'up' | 'down';
  change7d: number;
};

export type HomeHotSkin = {
  variantId: number;
  skinSlug: string;
  fullName: string;
  change7d: number | null;
  hotScore: number | null;
};

export type HomeFeaturedCollection = {
  slug: string;
  name: string;
  itemCount: number;
};

export type HomeTopMarket = {
  slug: string;
  name: string;
  feePercent: number | null;
};

export type HomeLatestArticle = {
  slug: string;
  title: string;
  publishedAt: string;
  category: string;
};

export type HomeResponse = {
  trendingSkins: HomeTrendingSkin[];
  cheapestOpportunities: HomeCheapestOpportunity[];
  topMovers: HomeTopMover[];
  hotSkins: HomeHotSkin[];
  featuredCollections: HomeFeaturedCollection[];
  topMarkets: HomeTopMarket[];
  latestArticles: HomeLatestArticle[];
};
