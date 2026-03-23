import {
  boolean,
  date,
  decimal,
  integer,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from 'drizzle-orm/pg-core';

// This file defines the structure of your database tables using the Drizzle ORM.
// TradeCS2: skins, variants, markets, prices, history, SEO content.

export const counterSchema = pgTable('counter', {
  id: serial('id').primaryKey(),
  count: integer('count').default(0),
  updatedAt: timestamp('updated_at', { mode: 'date' })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
  createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
});

/** CS2 skin collections (group of skins). */
export const collectionsSchema = pgTable('collections', {
  id: serial('id').primaryKey(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  name: varchar('name', { length: 255 }).notNull(),
  shortDescription: text('short_description'),
  description: text('description'),
  imageUrl: text('image_url'),
  itemCount: integer('item_count'),
  releasedYear: integer('released_year'),
  createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { mode: 'date' })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

/** CS2 skin base (weapon + skin name, rarity, collection). */
export const skinsSchema = pgTable('skins', {
  id: serial('id').primaryKey(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  weapon: varchar('weapon', { length: 64 }).notNull(),
  skinName: varchar('skin_name', { length: 128 }).notNull(),
  fullName: varchar('full_name', { length: 256 }).notNull(),
  rarity: varchar('rarity', { length: 32 }).notNull(),
  collection: varchar('collection', { length: 128 }),
  exteriorSupport: text('exterior_support'), // e.g. FN,MW,FT,WW,BS
  stattrakSupport: boolean('stattrak_support').default(false),
  souvenirSupport: boolean('souvenir_support').default(false),
  minFloat: decimal('min_float', { precision: 10, scale: 8 }),
  maxFloat: decimal('max_float', { precision: 10, scale: 8 }),
  image: varchar('image', { length: 512 }),
  createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { mode: 'date' })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

/** Skin variant (exterior + stattrak/souvenir). */
export const skinVariantsSchema = pgTable('skin_variants', {
  id: serial('id').primaryKey(),
  skinId: integer('skin_id')
    .notNull()
    .references(() => skinsSchema.id, { onDelete: 'cascade' }),
  exterior: varchar('exterior', { length: 8 }).notNull(),
  isStattrak: boolean('is_stattrak').default(false),
  isSouvenir: boolean('is_souvenir').default(false),
  variantSlug: varchar('variant_slug', { length: 320 }).notNull().unique(),
  displayName: varchar('display_name', { length: 256 }).notNull(),
});

/** Marketplace (Steam, Buff, etc.). */
export const marketsSchema = pgTable('markets', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 64 }).notNull(),
  slug: varchar('slug', { length: 64 }).notNull().unique(),
  feePercent: decimal('fee_percent', { precision: 5, scale: 2 }).default('0'),
  logo: varchar('logo', { length: 512 }),
  isActive: boolean('is_active').default(true),
  /** P2P, bot shop, or hybrid (P13 discovery). */
  marketType: varchar('market_type', { length: 16 }).default('hybrid').notNull(),
  supportsCrypto: boolean('supports_crypto').default(false).notNull(),
  instantSell: boolean('instant_sell').default(false).notNull(),
  /** Subjective 0–100 for compare table (seed/demo). */
  trustScore: integer('trust_score'),
  safetyScore: integer('safety_score'),
  /** Rough listing count for sort (demo). */
  inventorySize: integer('inventory_size'),
  updatedAt: timestamp('updated_at', { mode: 'date' })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

/** Current price per variant per market. */
export const marketPricesSchema = pgTable('market_prices', {
  id: serial('id').primaryKey(),
  variantId: integer('variant_id')
    .notNull()
    .references(() => skinVariantsSchema.id, { onDelete: 'cascade' }),
  marketId: integer('market_id')
    .notNull()
    .references(() => marketsSchema.id, { onDelete: 'cascade' }),
  price: decimal('price', { precision: 14, scale: 2 }).notNull(),
  currency: varchar('currency', { length: 4 }).default('USD'),
  listedAt: timestamp('listed_at', { mode: 'date' }),
  volume24h: integer('volume_24h'),
  liquidityScore: decimal('liquidity_score', { precision: 10, scale: 4 }),
  updatedAt: timestamp('updated_at', { mode: 'date' })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

/** Daily aggregate price history per variant per market. */
export const priceHistoryDailySchema = pgTable(
  'price_history_daily',
  {
    variantId: integer('variant_id')
      .notNull()
      .references(() => skinVariantsSchema.id, { onDelete: 'cascade' }),
    marketId: integer('market_id')
      .notNull()
      .references(() => marketsSchema.id, { onDelete: 'cascade' }),
    date: date('date', { mode: 'string' }).notNull(),
    avgPrice: decimal('avg_price', { precision: 14, scale: 2 }).notNull(),
    minPrice: decimal('min_price', { precision: 14, scale: 2 }),
    maxPrice: decimal('max_price', { precision: 14, scale: 2 }),
    /** Optional units: number of sales (see product docs; not USD volume). */
    salesCount: integer('sales_count').default(0),
    /** Optional: total items or USD notional — document source in importers. */
    volume: integer('volume'),
  },
  table => [
    primaryKey({ columns: [table.variantId, table.marketId, table.date] }),
  ],
);

/** Latest per-market snapshot for each variant (for fast compare). */
export const variantMarketSnapshotsSchema = pgTable('variant_market_snapshots', {
  id: serial('id').primaryKey(),
  variantId: integer('variant_id')
    .notNull()
    .references(() => skinVariantsSchema.id, { onDelete: 'cascade' }),
  marketId: integer('market_id')
    .notNull()
    .references(() => marketsSchema.id, { onDelete: 'cascade' }),
  price: decimal('price', { precision: 12, scale: 2 }).notNull(),
  currency: varchar('currency', { length: 10 }).default('USD').notNull(),
  volume24h: integer('volume_24h'),
  liquidityScore: integer('liquidity_score'),
  capturedAt: timestamp('captured_at', { mode: 'date' }).defaultNow().notNull(),
});

/** Pre-computed aggregates per variant for fast page render. */
export const variantAggregatesSchema = pgTable('variant_aggregates', {
  id: serial('id').primaryKey(),
  variantId: integer('variant_id')
    .notNull()
    .unique()
    .references(() => skinVariantsSchema.id, { onDelete: 'cascade' }),
  lowestPrice: decimal('lowest_price', { precision: 12, scale: 2 }),
  highestPrice: decimal('highest_price', { precision: 12, scale: 2 }),
  avgPrice: decimal('avg_price', { precision: 12, scale: 2 }),
  lowestMarketId: integer('lowest_market_id').references(() => marketsSchema.id, {
    onDelete: 'set null',
  }),
  highestMarketId: integer('highest_market_id').references(() => marketsSchema.id, {
    onDelete: 'set null',
  }),
  spreadPercent: decimal('spread_percent', { precision: 8, scale: 2 }),
  totalVolume24h: integer('total_volume_24h'),
  updatedAt: timestamp('updated_at', { mode: 'date' }).defaultNow().notNull(),
});

/** Aggregated trend metrics per variant (for movers/trending). */
export const variantTrendsSchema = pgTable('variant_trends', {
  id: serial('id').primaryKey(),
  variantId: integer('variant_id')
    .notNull()
    .unique()
    .references(() => skinVariantsSchema.id, { onDelete: 'cascade' }),
  change1d: decimal('change_1d', { precision: 8, scale: 2 }),
  change7d: decimal('change_7d', { precision: 8, scale: 2 }),
  change30d: decimal('change_30d', { precision: 8, scale: 2 }),
  volume24h: integer('volume_24h'),
  volume7d: integer('volume_7d'),
  momentumScore: decimal('momentum_score', { precision: 10, scale: 2 }),
  hotScore: decimal('hot_score', { precision: 10, scale: 2 }),
  updatedAt: timestamp('updated_at', { mode: 'date' }).defaultNow().notNull(),
});

/** SEO content for skins, collections, blog (MDX or plain text). */
export const seoContentsSchema = pgTable('seo_contents', {
  id: serial('id').primaryKey(),
  entityType: varchar('entity_type', { length: 32 }).notNull(), // skin | collection | blog
  entitySlug: varchar('entity_slug', { length: 256 }).notNull(),
  title: varchar('title', { length: 256 }),
  intro: text('intro'),
  mdxBody: text('mdx_body'),
  createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { mode: 'date' })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

/** Clerk (or other) user id — no local users table in phase 1 (P14 / R14). */
export const userWatchlistItemsSchema = pgTable(
  'user_watchlist_items',
  {
    id: serial('id').primaryKey(),
    userId: varchar('user_id', { length: 255 }).notNull(),
    entityType: varchar('entity_type', { length: 50 }).notNull(),
    entitySlug: varchar('entity_slug', { length: 255 }).notNull(),
    createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
  },
  table => [
    uniqueIndex('user_watchlist_items_user_entity_uidx').on(
      table.userId,
      table.entityType,
      table.entitySlug,
    ),
  ],
);

export const userAlertRulesSchema = pgTable('user_alert_rules', {
  id: serial('id').primaryKey(),
  userId: varchar('user_id', { length: 255 }).notNull(),
  entityType: varchar('entity_type', { length: 50 }).notNull(),
  entitySlug: varchar('entity_slug', { length: 255 }).notNull(),
  ruleType: varchar('rule_type', { length: 50 }).notNull(),
  thresholdValue: decimal('threshold_value', { precision: 12, scale: 2 }).notNull(),
  isEnabled: boolean('is_enabled').default(true).notNull(),
  /** Throttle repeat notifications (R14 #4 / #5). */
  lastTriggeredAt: timestamp('last_triggered_at', { mode: 'date' }),
  createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { mode: 'date' })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

/** Saved filter URLs (public query params only — R14 #7). */
export const userSavedViewsSchema = pgTable('user_saved_views', {
  id: serial('id').primaryKey(),
  userId: varchar('user_id', { length: 255 }).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  pageType: varchar('page_type', { length: 50 }).notNull(),
  queryString: text('query_string').notNull(),
  createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
});

export const userNotificationsSchema = pgTable('user_notifications', {
  id: serial('id').primaryKey(),
  userId: varchar('user_id', { length: 255 }).notNull(),
  type: varchar('type', { length: 50 }).notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  body: text('body'),
  isRead: boolean('is_read').default(false).notNull(),
  createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
});

/** Email preferences per Clerk user (P16). */
export const userEmailPreferencesSchema = pgTable(
  'user_email_preferences',
  {
    id: serial('id').primaryKey(),
    userId: varchar('user_id', { length: 255 }).notNull().unique(),
    alertsEnabled: boolean('alerts_enabled').default(true).notNull(),
    dailyDigestEnabled: boolean('daily_digest_enabled').default(false).notNull(),
    weeklyDigestEnabled: boolean('weekly_digest_enabled').default(true).notNull(),
    timezone: varchar('timezone', { length: 100 })
      .default('Asia/Singapore')
      .notNull(),
    createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { mode: 'date' })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
);

/** Delivery log with dedupe for transactional + digest emails (P16). */
export const emailDeliveriesSchema = pgTable(
  'email_deliveries',
  {
    id: serial('id').primaryKey(),
    userId: varchar('user_id', { length: 255 }).notNull(),
    type: varchar('type', { length: 50 }).notNull(), // alert, daily_digest, weekly_digest
    subject: varchar('subject', { length: 255 }).notNull(),
    providerMessageId: varchar('provider_message_id', { length: 255 }),
    status: varchar('status', { length: 50 }).notNull(), // queued, sent, failed
    errorMessage: text('error_message'),
    dedupeKey: varchar('dedupe_key', { length: 255 }),
    sentAt: timestamp('sent_at', { mode: 'date' }),
    createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
  },
  table => [
    uniqueIndex('email_deliveries_user_type_dedupe_uidx').on(
      table.userId,
      table.type,
      table.dedupeKey,
    ),
  ],
);

/** Optional precomputed digest payload snapshots (not required for phase 1). */
export const digestSnapshotsSchema = pgTable('digest_snapshots', {
  id: serial('id').primaryKey(),
  userId: varchar('user_id', { length: 255 }).notNull(),
  digestType: varchar('digest_type', { length: 50 }).notNull(), // daily, weekly
  periodKey: varchar('period_key', { length: 50 }).notNull(), // 2026-03-18, 2026-W12
  payloadJson: text('payload_json').notNull(),
  createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
});

/** Manual skin portfolios per Clerk user (P15). */
export const userPortfoliosSchema = pgTable('user_portfolios', {
  id: serial('id').primaryKey(),
  userId: varchar('user_id', { length: 255 }).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  isDefault: boolean('is_default').default(true).notNull(),
  createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { mode: 'date' })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

/** Holdings keyed by variant slug (P15). */
export const userPortfolioItemsSchema = pgTable(
  'user_portfolio_items',
  {
    id: serial('id').primaryKey(),
    portfolioId: integer('portfolio_id')
      .notNull()
      .references(() => userPortfoliosSchema.id, { onDelete: 'cascade' }),
    variantSlug: varchar('variant_slug', { length: 320 }).notNull(),
    quantity: integer('quantity').default(1).notNull(),
    buyPrice: decimal('buy_price', { precision: 12, scale: 2 }),
    buyCurrency: varchar('buy_currency', { length: 10 }).default('USD').notNull(),
    buyDate: timestamp('buy_date', { mode: 'date' }),
    notes: varchar('notes', { length: 500 }),
    createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { mode: 'date' })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  table => [
    uniqueIndex('user_portfolio_items_portfolio_variant_uidx').on(
      table.portfolioId,
      table.variantSlug,
    ),
  ],
);

/** Admin ops: market sync health logs (P17). */
export const marketSyncRunsSchema = pgTable('market_sync_runs', {
  id: serial('id').primaryKey(),
  marketSlug: varchar('market_slug', { length: 100 }).notNull(),
  status: varchar('status', { length: 50 }).notNull(), // success, failed, partial
  startedAt: timestamp('started_at', { mode: 'date' }).notNull(),
  finishedAt: timestamp('finished_at', { mode: 'date' }),
  snapshotsInserted: integer('snapshots_inserted'),
  variantsAffected: integer('variants_affected'),
  errorMessage: text('error_message'),
  createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
});

/** Admin ops: background job execution logs (P17). */
export const jobRunsSchema = pgTable('job_runs', {
  id: serial('id').primaryKey(),
  jobName: varchar('job_name', { length: 100 }).notNull(), // rebuild_aggregates, evaluate_alerts, send_daily_digest, ...
  status: varchar('status', { length: 50 }).notNull(), // queued, running, success, failed
  startedAt: timestamp('started_at', { mode: 'date' }).notNull(),
  finishedAt: timestamp('finished_at', { mode: 'date' }),
  processedCount: integer('processed_count'),
  successCount: integer('success_count'),
  failedCount: integer('failed_count'),
  errorMessage: text('error_message'),
  createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
});

/** Admin ops: search submit/click analytics (P17). */
export const searchEventsSchema = pgTable('search_events', {
  id: serial('id').primaryKey(),
  query: varchar('query', { length: 255 }).notNull(),
  resultCount: integer('result_count').notNull(),
  clickedType: varchar('clicked_type', { length: 50 }),
  clickedSlug: varchar('clicked_slug', { length: 255 }),
  createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
});

/** Admin ops: data integrity issues to track and resolve (P17). */
export const dataQualityIssuesSchema = pgTable(
  'data_quality_issues',
  {
    id: serial('id').primaryKey(),
    issueType: varchar('issue_type', { length: 100 }).notNull(),
    entityType: varchar('entity_type', { length: 50 }).notNull(),
    entitySlug: varchar('entity_slug', { length: 255 }).notNull(),
    severity: varchar('severity', { length: 50 }).notNull(), // low, medium, high
    message: text('message'),
    status: varchar('status', { length: 50 }).default('open').notNull(), // open, ignored, resolved
    createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
  },
  table => [
    uniqueIndex('data_quality_issues_issue_entity_uidx').on(
      table.issueType,
      table.entityType,
      table.entitySlug,
    ),
  ],
);
