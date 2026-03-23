import { getAllBlogPosts } from '@/features/blog/blog-queries';

export const getRelatedArticlesForEntity = (
  entityType: 'skin' | 'market' | 'collection',
  slug: string,
) => {
  const posts = getAllBlogPosts();

  return posts
    .filter((post) => {
      if (entityType === 'skin') {
        return (post.relatedSkins ?? []).includes(slug);
      }

      if (entityType === 'market') {
        return (post.relatedMarkets ?? []).includes(slug);
      }

      if (entityType === 'collection') {
        return (post as unknown as { relatedCollections?: string[] }).relatedCollections?.includes(slug) ?? false;
      }

      return false;
    })
    .slice(0, 6);
};
