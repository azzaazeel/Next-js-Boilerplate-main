import { and, desc, eq } from 'drizzle-orm';
import { db } from '@/libs/DB';
import { userSavedViewsSchema } from '@/models/Schema';

export type SavedViewRow = {
  id: number;
  name: string;
  pageType: string;
  queryString: string;
  createdAt: Date;
};

export const listSavedViewsForUser = async (userId: string): Promise<SavedViewRow[]> => {
  const rows = await db
    .select()
    .from(userSavedViewsSchema)
    .where(eq(userSavedViewsSchema.userId, userId))
    .orderBy(desc(userSavedViewsSchema.createdAt));

  return rows.map(r => ({
    id: r.id,
    name: r.name,
    pageType: r.pageType,
    queryString: r.queryString,
    createdAt: r.createdAt,
  }));
};

export const deleteSavedView = async (userId: string, viewId: number) => {
  const result = await db
    .delete(userSavedViewsSchema)
    .where(
      and(eq(userSavedViewsSchema.id, viewId), eq(userSavedViewsSchema.userId, userId)),
    )
    .returning({ id: userSavedViewsSchema.id });

  return result.length > 0;
};
