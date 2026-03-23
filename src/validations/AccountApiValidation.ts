import * as z from 'zod';

export const watchlistEntityTypeSchema = z.enum(['skin', 'variant']);

export const watchlistBodySchema = z.object({
  entityType: watchlistEntityTypeSchema,
  entitySlug: z.string().min(1).max(255),
});

export const watchlistDeleteBodySchema = watchlistBodySchema;

export const alertRuleTypeSchema = z.enum([
  'price_below',
  'spread_above',
  'change7d_above',
]);

export const alertCreateBodySchema = z.object({
  entityType: z.literal('variant'),
  entitySlug: z.string().min(1).max(320),
  ruleType: alertRuleTypeSchema,
  thresholdValue: z.coerce.number().finite(),
});

export const savedViewBodySchema = z.object({
  name: z.string().min(1).max(255),
  pageType: z.enum(['skins', 'markets', 'search']),
  /** Public filter params only (R14 #7). */
  queryString: z.string().min(1).max(2048),
});

export const notificationPatchSchema = z.object({
  id: z.number().int().positive(),
  isRead: z.boolean(),
});

export const alertPatchBodySchema = z.object({
  id: z.number().int().positive(),
  isEnabled: z.boolean(),
});

export const emailPreferencesPatchBodySchema = z.object({
  alertsEnabled: z.boolean(),
  dailyDigestEnabled: z.boolean(),
  weeklyDigestEnabled: z.boolean(),
  /** IANA timezone id (e.g. `Asia/Ho_Chi_Minh`). */
  timezone: z.string().min(1).max(100),
});

export const portfolioItemPostBodySchema = z.object({
  variantSlug: z.string().min(1).max(320),
  quantity: z.coerce.number().int().min(1).max(99_999),
  buyPrice: z.coerce.number().finite().optional(),
  buyCurrency: z.string().min(1).max(10).optional(),
  notes: z.string().max(500).optional(),
});

export const portfolioItemDeleteBodySchema = z.object({
  variantSlug: z.string().min(1).max(320),
});
