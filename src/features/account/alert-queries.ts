import { and, desc, eq } from 'drizzle-orm';
import { db } from '@/libs/DB';
import { userAlertRulesSchema } from '@/models/Schema';

export type AlertRuleRow = {
  id: number;
  entityType: string;
  entitySlug: string;
  ruleType: string;
  thresholdValue: string;
  isEnabled: boolean;
  lastTriggeredAt: Date | null;
};

export const listAlertRulesForUser = async (userId: string): Promise<AlertRuleRow[]> => {
  const rows = await db
    .select()
    .from(userAlertRulesSchema)
    .where(eq(userAlertRulesSchema.userId, userId))
    .orderBy(desc(userAlertRulesSchema.createdAt));

  return rows.map(r => ({
    id: r.id,
    entityType: r.entityType,
    entitySlug: r.entitySlug,
    ruleType: r.ruleType,
    thresholdValue: r.thresholdValue.toString(),
    isEnabled: r.isEnabled,
    lastTriggeredAt: r.lastTriggeredAt ?? null,
  }));
};

export const setAlertRuleEnabled = async (
  userId: string,
  ruleId: number,
  isEnabled: boolean,
) => {
  const result = await db
    .update(userAlertRulesSchema)
    .set({ isEnabled, updatedAt: new Date() })
    .where(
      and(eq(userAlertRulesSchema.id, ruleId), eq(userAlertRulesSchema.userId, userId)),
    )
    .returning({ id: userAlertRulesSchema.id });

  return result.length > 0;
};

export const deleteAlertRule = async (userId: string, ruleId: number) => {
  const result = await db
    .delete(userAlertRulesSchema)
    .where(
      and(eq(userAlertRulesSchema.id, ruleId), eq(userAlertRulesSchema.userId, userId)),
    )
    .returning({ id: userAlertRulesSchema.id });

  return result.length > 0;
};
