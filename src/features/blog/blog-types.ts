export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  publishedAt: string;
  category: 'guides' | 'market-insights' | 'beginner-tips' | 'comparisons';
  author?: string;
  cover?: string;
  tags?: string[];
  relatedSkins?: string[];
  relatedMarkets?: string[];
  featured?: boolean;
  body: string;
};

export type BlogListItem = Omit<BlogPost, 'body'>;
