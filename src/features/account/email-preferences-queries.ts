import { eq } from 'drizzle-orm';
import { db } from '@/libs/DB';
import { userEmailPreferencesSchema } from '@/models/Schema';

export type EmailPreferencesRow = typeof userEmailPreferencesSchema.$inferSelect;

export const getEmailPreferences = async (userId: string): Promise<EmailPreferencesRow | null> => {
  const rows = await db
    .select()
    .from(userEmailPreferencesSchema)
    .where(eq(userEmailPreferencesSchema.userId, userId))
    .limit(1);

  return rows[0] ?? null;
};

export const ensureEmailPreferences = async (
  userId: string,
): Promise<EmailPreferencesRow> => {
  const existing = await getEmailPreferences(userId);
  if (existing) {
    return existing;
  }

  const [inserted] = await db
    .insert(userEmailPreferencesSchema)
    .values({
      userId,
      alertsEnabled: true,
      dailyDigestEnabled: false,
      weeklyDigestEnabled: true,
      timezone: 'Asia/Singapore',
    })
    .onConflictDoNothing({ target: [userEmailPreferencesSchema.userId] })
    .returning();

  if (inserted) {
    return inserted;
  }

  // Race fallback: read again.
  const fallback = await getEmailPreferences(userId);
  if (!fallback) {
    throw new Error('Failed to ensure email preferences');
  }
  return fallback;
};

export const updateEmailPreferences = async (
  userId: string,
  patch: {
    alertsEnabled: boolean;
    dailyDigestEnabled: boolean;
    weeklyDigestEnabled: boolean;
    timezone: string;
  },
): Promise<boolean> => {
  const result = await db
    .update(userEmailPreferencesSchema)
    .set({
      alertsEnabled: patch.alertsEnabled,
      dailyDigestEnabled: patch.dailyDigestEnabled,
      weeklyDigestEnabled: patch.weeklyDigestEnabled,
      timezone: patch.timezone,
      updatedAt: new Date(),
    })
    .where(eq(userEmailPreferencesSchema.userId, userId))
    .returning({ id: userEmailPreferencesSchema.id });

  return result.length > 0;
};
