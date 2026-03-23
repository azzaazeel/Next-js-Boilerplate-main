import { desc } from 'drizzle-orm';
import { db } from '@/libs/DB';
import { collectionsSchema } from '@/models/Schema';

export const listCollections = async () => {
  const items = await db
    .select({
      slug: collectionsSchema.slug,
      name: collectionsSchema.name,
      shortDescription: collectionsSchema.shortDescription,
      itemCount: collectionsSchema.itemCount,
    })
    .from(collectionsSchema)
    .orderBy(desc(collectionsSchema.itemCount));

  return items;
};
