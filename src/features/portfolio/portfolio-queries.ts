import { and, desc, eq, inArray } from 'drizzle-orm';
import { db } from '@/libs/DB';
import {
  marketsSchema,
  skinsSchema,
  skinVariantsSchema,
  userPortfolioItemsSchema,
  userPortfoliosSchema,
  variantAggregatesSchema,
  variantTrendsSchema,
} from '@/models/Schema';

export type PortfolioItemRow = typeof userPortfolioItemsSchema.$inferSelect;
export type PortfolioRow = typeof userPortfoliosSchema.$inferSelect;

/**
 * Ensures the user has a default portfolio row (P15).
 * @param userId
 */
export const ensureDefaultPortfolio = async (userId: string): Promise<PortfolioRow> => {
  const existing = await db
    .select()
    .from(userPortfoliosSchema)
    .where(
      and(eq(userPortfoliosSchema.userId, userId), eq(userPortfoliosSchema.isDefault, true)),
    )
    .orderBy(desc(userPortfoliosSchema.id))
    .limit(1);

  if (existing[0]) {
    return existing[0];
  }

  const [inserted] = await db
    .insert(userPortfoliosSchema)
    .values({
      userId,
      name: 'Default',
      isDefault: true,
    })
    .returning();

  if (!inserted) {
    throw new Error('Failed to create default portfolio');
  }

  return inserted;
};

export type PortfolioValuationRaw = {
  portfolio: PortfolioRow;
  items: PortfolioItemRow[];
  variants: {
    id: number;
    variantSlug: string;
    displayName: string;
    skinSlug: string;
  }[];
  aggregates: (typeof variantAggregatesSchema.$inferSelect)[];
  trends: (typeof variantTrendsSchema.$inferSelect)[];
  lowestMarketNames: Map<number, string>;
};

/**
 * Loads default portfolio, items, variants, aggregates, trends, and lowest-market labels.
 * @param userId
 */
export const getPortfolioValuation = async (userId: string): Promise<PortfolioValuationRaw> => {
  const portfolio = await ensureDefaultPortfolio(userId);

  const items = await db
    .select()
    .from(userPortfolioItemsSchema)
    .where(eq(userPortfolioItemsSchema.portfolioId, portfolio.id))
    .orderBy(desc(userPortfolioItemsSchema.updatedAt));

  const slugs = [...new Set(items.map(i => i.variantSlug))];
  if (slugs.length === 0) {
    return {
      portfolio,
      items,
      variants: [],
      aggregates: [],
      trends: [],
      lowestMarketNames: new Map(),
    };
  }

  const variantRows = await db
    .select({
      id: skinVariantsSchema.id,
      variantSlug: skinVariantsSchema.variantSlug,
      displayName: skinVariantsSchema.displayName,
      skinSlug: skinsSchema.slug,
    })
    .from(skinVariantsSchema)
    .innerJoin(skinsSchema, eq(skinsSchema.id, skinVariantsSchema.skinId))
    .where(inArray(skinVariantsSchema.variantSlug, slugs));

  const variantIds = variantRows.map(v => v.id);
  if (variantIds.length === 0) {
    return {
      portfolio,
      items,
      variants: variantRows,
      aggregates: [],
      trends: [],
      lowestMarketNames: new Map(),
    };
  }

  const [aggregates, trends] = await Promise.all([
    db
      .select()
      .from(variantAggregatesSchema)
      .where(inArray(variantAggregatesSchema.variantId, variantIds)),
    db
      .select()
      .from(variantTrendsSchema)
      .where(inArray(variantTrendsSchema.variantId, variantIds)),
  ]);

  const marketIds = [
    ...new Set(
      aggregates
        .map(a => a.lowestMarketId)
        .filter((id): id is number => id != null),
    ),
  ];

  const lowestMarketNames = new Map<number, string>();
  if (marketIds.length > 0) {
    const marketRows = await db
      .select({ id: marketsSchema.id, name: marketsSchema.name })
      .from(marketsSchema)
      .where(inArray(marketsSchema.id, marketIds));
    for (const m of marketRows) {
      lowestMarketNames.set(m.id, m.name);
    }
  }

  return {
    portfolio,
    items,
    variants: variantRows,
    aggregates,
    trends,
    lowestMarketNames,
  };
};

/**
 * Returns true if variant slug exists in `skin_variants`.
 * @param variantSlug
 */
export const variantSlugExists = async (variantSlug: string): Promise<boolean> => {
  const rows = await db
    .select({ id: skinVariantsSchema.id })
    .from(skinVariantsSchema)
    .where(eq(skinVariantsSchema.variantSlug, variantSlug))
    .limit(1);
  return rows.length > 0;
};
