import { and, desc, eq } from 'drizzle-orm';
import { db } from '@/libs/DB';
import { userNotificationsSchema } from '@/models/Schema';

export type NotificationRow = {
  id: number;
  type: string;
  title: string;
  body: string | null;
  isRead: boolean;
  createdAt: Date;
};

export const listNotificationsForUser = async (userId: string): Promise<NotificationRow[]> => {
  const rows = await db
    .select()
    .from(userNotificationsSchema)
    .where(eq(userNotificationsSchema.userId, userId))
    .orderBy(desc(userNotificationsSchema.createdAt))
    .limit(100);

  return rows.map(r => ({
    id: r.id,
    type: r.type,
    title: r.title,
    body: r.body,
    isRead: r.isRead,
    createdAt: r.createdAt,
  }));
};

export const setNotificationRead = async (
  userId: string,
  notificationId: number,
  isRead: boolean,
) => {
  const result = await db
    .update(userNotificationsSchema)
    .set({ isRead })
    .where(
      and(
        eq(userNotificationsSchema.id, notificationId),
        eq(userNotificationsSchema.userId, userId),
      ),
    )
    .returning({ id: userNotificationsSchema.id });

  return result.length > 0;
};
