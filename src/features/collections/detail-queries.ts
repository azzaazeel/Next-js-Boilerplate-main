import { and, desc, eq } from 'drizzle-orm';
import { db } from '@/libs/DB';

export const getCollectionDetail = async (slug: string) => {
  const collection = await db.query.collectionsSchema.findFirst({
    where(fields) {
      return eq(fields.slug, slug);
    },
  });

  if (!collection) {
    return null;
  }

  const skins = await db.query.skinsSchema.findMany({
    where(fields) {
      return eq(fields.collection, collection.name);
    },
    orderBy(fields) {
      return [desc(fields.updatedAt)];
    },
  });

  const seo = await db.query.seoContentsSchema.findFirst({
    where(fields) {
      return and(
        eq(fields.entityType, 'collection'),
        eq(fields.entitySlug, slug),
      );
    },
  });

  return {
    collection,
    skins,
    seo,
  };
};
