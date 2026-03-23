import { and, eq } from 'drizzle-orm';
import { deliverAlertEmail } from '@/features/alerts/deliver-alert-email';
import { db } from '@/libs/DB';
import { Env } from '@/libs/Env';
import {
  skinsSchema,
  skinVariantsSchema,
  userAlertRulesSchema,
  userNotificationsSchema,
  variantAggregatesSchema,
  variantTrendsSchema,
} from '@/models/Schema';

const THROTTLE_MS = 6 * 60 * 60 * 1000;

/**
 * Evaluates enabled variant alert rules after trend/aggregate updates (P14 §13, R14 #5).
 * @param variantId
 */
export const evaluateAlertsForVariant = async (variantId: number) => {
  const [variant] = await db
    .select()
    .from(skinVariantsSchema)
    .where(eq(skinVariantsSchema.id, variantId))
    .limit(1);

  if (!variant) {
    return;
  }

  const entitySlug = variant.variantSlug;

  const [skin] = await db
    .select({ slug: skinsSchema.slug })
    .from(skinsSchema)
    .where(eq(skinsSchema.id, variant.skinId))
    .limit(1);

  const ctaUrl
    = Env.NEXT_PUBLIC_APP_URL && skin?.slug
      ? `${Env.NEXT_PUBLIC_APP_URL}/skins/${skin.slug}#skin-variant-${variant.id}`
      : undefined;

  const rules = await db
    .select()
    .from(userAlertRulesSchema)
    .where(
      and(
        eq(userAlertRulesSchema.entitySlug, entitySlug),
        eq(userAlertRulesSchema.entityType, 'variant'),
        eq(userAlertRulesSchema.isEnabled, true),
      ),
    );

  if (rules.length === 0) {
    return;
  }

  const [aggregate] = await db
    .select()
    .from(variantAggregatesSchema)
    .where(eq(variantAggregatesSchema.variantId, variantId))
    .limit(1);

  const [trend] = await db
    .select()
    .from(variantTrendsSchema)
    .where(eq(variantTrendsSchema.variantId, variantId))
    .limit(1);

  const now = Date.now();
  const windowKey = String(Math.floor(now / THROTTLE_MS));

  for (const rule of rules) {
    let triggered = false;
    const threshold = Number(rule.thresholdValue);

    if (!Number.isFinite(threshold)) {
      continue;
    }

    if (rule.ruleType === 'price_below' && aggregate?.lowestPrice != null) {
      triggered = Number(aggregate.lowestPrice) <= threshold;
    }

    if (rule.ruleType === 'spread_above' && aggregate?.spreadPercent != null) {
      triggered = Number(aggregate.spreadPercent) >= threshold;
    }

    if (rule.ruleType === 'change7d_above' && trend?.change7d != null) {
      triggered = Number(trend.change7d) >= threshold;
    }

    if (!triggered) {
      continue;
    }

    const last = rule.lastTriggeredAt?.getTime() ?? 0;
    if (now - last < THROTTLE_MS) {
      continue;
    }

    await db.insert(userNotificationsSchema).values({
      userId: rule.userId,
      type: 'alert_triggered',
      title: `Alert: ${entitySlug}`,
      body: `${rule.ruleType} threshold ${rule.thresholdValue}`,
      isRead: false,
    });

    await db
      .update(userAlertRulesSchema)
      .set({ lastTriggeredAt: new Date(), updatedAt: new Date() })
      .where(eq(userAlertRulesSchema.id, rule.id));

    await deliverAlertEmail({
      userId: rule.userId,
      dedupeKey: `alert:${rule.id}:${windowKey}`,
      subject: `TradeCS2 alert: ${entitySlug}`,
      title: `Alert: ${entitySlug}`,
      body: `${rule.ruleType} threshold ${rule.thresholdValue}`,
      ctaUrl,
    });
  }
};
