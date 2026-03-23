export type SearchResultType = 'skin' | 'market' | 'collection' | 'article';

export type SearchResultItem = {
  type: SearchResultType;
  slug: string;
  title: string;
  description?: string;
  imageUrl?: string | null;
  extra?: Record<string, unknown>;
};
