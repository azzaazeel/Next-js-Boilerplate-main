import type { MarketListItem, MarketsSearchParams } from './types';
import { and, asc, desc, eq, ilike, sql } from 'drizzle-orm';
import { db } from '@/libs/DB';
import { marketsSchema } from '@/models/Schema';

const PAGE_SIZE = 24;

const getMarketsOrderBy = (sort?: MarketsSearchParams['sort']) => {
  switch (sort) {
    case 'fee_asc':
      return [asc(marketsSchema.feePercent)];
    case 'inventory_desc':
      return [desc(marketsSchema.inventorySize)];
    case 'safety_desc':
      return [desc(marketsSchema.safetyScore)];
    case 'updated':
      return [desc(marketsSchema.updatedAt)];
    case 'trust_desc':
    default:
      return [desc(marketsSchema.trustScore)];
  }
};

export const listMarkets = async (
  params: MarketsSearchParams = {},
): Promise<{
  items: MarketListItem[];
  total: number;
  page: number;
  pageSize: number;
}> => {
  const rawPage = Number(params.page ?? '1');
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
  const offset = (page - 1) * PAGE_SIZE;

  const conditions = [];

  if (params.q) {
    conditions.push(ilike(marketsSchema.name, `%${params.q}%`));
  }

  if (params.type) {
    conditions.push(eq(marketsSchema.marketType, params.type));
  }

  if (params.crypto === '1') {
    conditions.push(eq(marketsSchema.supportsCrypto, true));
  }

  if (params.instantSell === '1') {
    conditions.push(eq(marketsSchema.instantSell, true));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [rows, totalRows] = await Promise.all([
    db
      .select({
        id: marketsSchema.id,
        slug: marketsSchema.slug,
        name: marketsSchema.name,
        logoUrl: marketsSchema.logo,
        feePercent: marketsSchema.feePercent,
        isActive: marketsSchema.isActive,
        marketType: marketsSchema.marketType,
        supportsCrypto: marketsSchema.supportsCrypto,
        instantSell: marketsSchema.instantSell,
        trustScore: marketsSchema.trustScore,
        safetyScore: marketsSchema.safetyScore,
        inventorySize: marketsSchema.inventorySize,
      })
      .from(marketsSchema)
      .where(whereClause)
      .orderBy(...getMarketsOrderBy(params.sort))
      .limit(PAGE_SIZE)
      .offset(offset),
    db
      .select({
        count: sql<number>`cast(count(*) as int)`,
      })
      .from(marketsSchema)
      .where(whereClause),
  ]);

  const items: MarketListItem[] = rows.map(row => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    logoUrl: row.logoUrl,
    feePercent: row.feePercent ? row.feePercent.toString() : null,
    isActive: row.isActive ?? true,
    marketType: row.marketType,
    supportsCrypto: row.supportsCrypto,
    instantSell: row.instantSell,
    trustScore: row.trustScore,
    safetyScore: row.safetyScore,
    inventorySize: row.inventorySize,
  }));

  return {
    items,
    total: totalRows[0]?.count ?? 0,
    page,
    pageSize: PAGE_SIZE,
  };
};
