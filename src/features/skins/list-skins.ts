import type { SQL } from 'drizzle-orm';
import type { SkinBadge, SkinListItem, SkinsSearchParams } from './types';
import { and, asc, desc, eq, sql } from 'drizzle-orm';
import { db } from '@/libs/DB';
import { marketPricesSchema, skinsSchema, skinVariantsSchema } from '@/models/Schema';
import { buildSkinsTableWhere } from './skin-list-filters';

const PAGE_SIZE = 24;

/** R13 #7 — fixed thresholds for list badges (demo). */
const RISING_MIN = 5;
const FALLING_MAX = -5;
const SPREAD_HIGH = 10;
const HOT_MIN = 75;

const parseNum = (value: string | null | undefined) => {
  if (value == null || value === '') {
    return null;
  }
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};

const buildBadges = (input: {
  change7dMax: string | null;
  spreadMax: string | null;
  hotMax: string | null;
}): SkinBadge[] => {
  const badges: SkinBadge[] = [];
  const ch = parseNum(input.change7dMax);
  const sp = parseNum(input.spreadMax);
  const hot = parseNum(input.hotMax);

  if (ch != null && ch >= RISING_MIN) {
    badges.push('rising');
  }
  if (ch != null && ch <= FALLING_MAX) {
    badges.push('falling');
  }
  if (sp != null && sp >= SPREAD_HIGH) {
    badges.push('high_spread');
  }
  if (hot != null && hot >= HOT_MIN) {
    badges.push('hot');
  }

  return badges;
};

const variantJoinOn = (params: SkinsSearchParams): SQL => {
  const parts: SQL[] = [eq(skinVariantsSchema.skinId, skinsSchema.id)];
  if (params.exterior) {
    parts.push(eq(skinVariantsSchema.exterior, params.exterior));
  }
  if (params.stattrak === '1') {
    parts.push(eq(skinVariantsSchema.isStattrak, true));
  }
  if (params.souvenir === '1') {
    parts.push(eq(skinVariantsSchema.isSouvenir, true));
  }
  if (parts.length === 1) {
    return parts[0]!;
  }
  const merged = and(...parts);
  return merged ?? parts[0]!;
};

const needsInnerVariantJoin = (params: SkinsSearchParams) =>
  Boolean(params.exterior || params.stattrak === '1' || params.souvenir === '1');

const buildHavingClause = (params: SkinsSearchParams): SQL | undefined => {
  const parts: SQL[] = [];
  const minP = params.minPrice ? Number(params.minPrice) : Number.NaN;
  const maxP = params.maxPrice ? Number(params.maxPrice) : Number.NaN;

  if (Number.isFinite(minP)) {
    parts.push(sql`min(${marketPricesSchema.price}) >= ${String(minP)}`);
  }
  if (Number.isFinite(maxP)) {
    parts.push(sql`min(${marketPricesSchema.price}) <= ${String(maxP)}`);
  }

  if (parts.length === 0) {
    return undefined;
  }
  return parts.length === 1 ? parts[0]! : and(...parts);
};

const maxSpreadSubq = sql<string | null>`(
  select max(cast(va.spread_percent as numeric))
  from variant_aggregates va
  inner join skin_variants sv on sv.id = va.variant_id
  where sv.skin_id = ${skinsSchema.id}
)`;

const sumVolSubq = sql<number | null>`(
  select coalesce(sum(va.total_volume_24h), 0)::int
  from variant_aggregates va
  inner join skin_variants sv on sv.id = va.variant_id
  where sv.skin_id = ${skinsSchema.id}
)`;

const maxChange7dSubq = sql<string | null>`(
  select max(cast(vt.change_7d as numeric))::text
  from variant_trends vt
  inner join skin_variants sv on sv.id = vt.variant_id
  where sv.skin_id = ${skinsSchema.id}
)`;

const maxHotSubq = sql<string | null>`(
  select max(cast(vt.hot_score as numeric))::text
  from variant_trends vt
  inner join skin_variants sv on sv.id = vt.variant_id
  where sv.skin_id = ${skinsSchema.id}
)`;

const bestVariantSubq = sql<string | null>`(
  select sv.display_name
  from skin_variants sv
  left join variant_trends vt on vt.variant_id = sv.id
  where sv.skin_id = ${skinsSchema.id}
  order by cast(vt.hot_score as numeric) desc nulls last
  limit 1
)`;

const orderGain7dDesc = desc(sql`(
  select max(cast(vt.change_7d as numeric))
  from variant_trends vt
  inner join skin_variants sv on sv.id = vt.variant_id
  where sv.skin_id = ${skinsSchema.id}
)`);

const orderLoss7dAsc = asc(sql`(
  select min(cast(vt.change_7d as numeric))
  from variant_trends vt
  inner join skin_variants sv on sv.id = vt.variant_id
  where sv.skin_id = ${skinsSchema.id}
)`);

const orderSpreadDesc = desc(sql`(
  select max(cast(va.spread_percent as numeric))
  from variant_aggregates va
  inner join skin_variants sv on sv.id = va.variant_id
  where sv.skin_id = ${skinsSchema.id}
)`);

const orderHotDesc = desc(sql`(
  select max(cast(vt.hot_score as numeric))
  from variant_trends vt
  inner join skin_variants sv on sv.id = vt.variant_id
  where sv.skin_id = ${skinsSchema.id}
)`);

const getListOrderBy = (sort?: SkinsSearchParams['sort']) => {
  switch (sort) {
    case 'price_asc':
      return asc(sql`min(${marketPricesSchema.price})`);
    case 'price_desc':
      return desc(sql`min(${marketPricesSchema.price})`);
    case 'volume_desc':
      return desc(sql`max(${marketPricesSchema.volume24h})`);
    case 'gain_7d_desc':
      return orderGain7dDesc;
    case 'loss_7d_asc':
      return orderLoss7dAsc;
    case 'spread_desc':
      return orderSpreadDesc;
    case 'hot_desc':
      return orderHotDesc;
    case 'updated':
    default:
      return desc(skinsSchema.updatedAt);
  }
};

const listSelectFields = {
  id: skinsSchema.id,
  slug: skinsSchema.slug,
  name: skinsSchema.fullName,
  weapon: skinsSchema.weapon,
  rarity: skinsSchema.rarity,
  collection: skinsSchema.collection,
  imageUrl: skinsSchema.image,
  minPrice: sql<string | null>`min(${marketPricesSchema.price})`,
  volume24h: sql<number | null>`max(${marketPricesSchema.volume24h})`,
  maxSpread: maxSpreadSubq,
  sumVolume24h: sumVolSubq,
  change7dMax: maxChange7dSubq,
  hotMax: maxHotSubq,
  bestVariantName: bestVariantSubq,
};

/**
 * Paginated skin discovery list with variant-aware joins and aggregate subqueries (P13).
 * @param params
 */
export const listSkins = async (params: SkinsSearchParams = {}): Promise<{
  items: SkinListItem[];
  total: number;
  page: number;
  pageSize: number;
}> => {
  const rawPage = Number(params.page ?? '1');
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
  const pageSize = PAGE_SIZE;
  const offset = (page - 1) * pageSize;

  const whereClause = buildSkinsTableWhere(params);
  const havingClause = buildHavingClause(params);
  const inner = needsInnerVariantJoin(params);

  const baseRows = () => {
    if (inner) {
      return db
        .select(listSelectFields)
        .from(skinsSchema)
        .innerJoin(skinVariantsSchema, variantJoinOn(params))
        .leftJoin(
          marketPricesSchema,
          eq(marketPricesSchema.variantId, skinVariantsSchema.id),
        )
        .where(whereClause)
        .groupBy(skinsSchema.id);
    }

    return db
      .select(listSelectFields)
      .from(skinsSchema)
      .leftJoin(skinVariantsSchema, eq(skinVariantsSchema.skinId, skinsSchema.id))
      .leftJoin(
        marketPricesSchema,
        eq(marketPricesSchema.variantId, skinVariantsSchema.id),
      )
      .where(whereClause)
      .groupBy(skinsSchema.id);
  };

  const withHaving = (q: ReturnType<typeof baseRows>) =>
    havingClause ? q.having(havingClause) : q;

  const groupedSubquery = withHaving(baseRows()).as('skin_groups');

  const [countRow] = await db
    .select({ c: sql<number>`cast(count(*) as int)` })
    .from(groupedSubquery);

  const rows = await withHaving(baseRows())
    .orderBy(getListOrderBy(params.sort))
    .limit(pageSize)
    .offset(offset);

  const items: SkinListItem[] = rows.map(row => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    weapon: row.weapon,
    rarity: row.rarity,
    collection: row.collection,
    imageUrl: row.imageUrl,
    priceHint: row.minPrice ? row.minPrice.toString() : null,
    volume24h: row.volume24h,
    bestVariantName: row.bestVariantName,
    change7dMax: row.change7dMax,
    spreadMax: row.maxSpread,
    hotMax: row.hotMax,
    sumVolume24h: row.sumVolume24h,
    badges: buildBadges({
      change7dMax: row.change7dMax,
      spreadMax: row.maxSpread,
      hotMax: row.hotMax,
    }),
  }));

  return {
    items,
    total: countRow?.c ?? 0,
    page,
    pageSize,
  };
};
