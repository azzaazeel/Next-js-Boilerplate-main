import type { SkinDetailResponse, SkinPriceRow } from './types';
import { and, asc, eq, inArray } from 'drizzle-orm';
import { db } from '@/libs/DB';
import {
  marketPricesSchema,
  marketsSchema,
  priceHistoryDailySchema,
} from '@/models/Schema';
import { mapSkinPageData } from './mapper';

export { listSkins } from './list-skins';

export const getSkinPageData = async (slug: string) => {
  const skin = await db.query.skinsSchema.findFirst({
    where(fields) {
      return eq(fields.slug, slug);
    },
  });

  if (!skin) {
    return null;
  }

  const collection
    = skin.collection === null
      ? null
      : await db.query.collectionsSchema.findFirst({
          where(fields) {
            return eq(fields.name, skin.collection!);
          },
        });

  const variants = await db.query.skinVariantsSchema.findMany({
    where(fields) {
      return eq(fields.skinId, skin.id);
    },
    orderBy(fields) {
      return [asc(fields.id)];
    },
  });

  const variantIds = variants.map(variant => variant.id);

  const pricesRaw
    = variantIds.length === 0
      ? []
      : await db
          .select({
            variantId: marketPricesSchema.variantId,
            price: marketPricesSchema.price,
            currency: marketPricesSchema.currency,
            volume24h: marketPricesSchema.volume24h,
            marketName: marketsSchema.name,
            marketSlug: marketsSchema.slug,
            marketLogo: marketsSchema.logo,
          })
          .from(marketPricesSchema)
          .innerJoin(marketsSchema, eq(marketsSchema.id, marketPricesSchema.marketId))
          .where(inArray(marketPricesSchema.variantId, variantIds));

  const seo = await db.query.seoContentsSchema.findFirst({
    where(fields) {
      return and(eq(fields.entityType, 'skin'), eq(fields.entitySlug, slug));
    },
  });

  const history
    = variantIds.length === 0
      ? []
      : await db
          .select()
          .from(priceHistoryDailySchema)
          .where(inArray(priceHistoryDailySchema.variantId, variantIds));

  return {
    skin,
    variants,
    prices: pricesRaw.map(price => ({
      variantId: price.variantId,
      marketSlug: price.marketSlug,
      marketName: price.marketName,
      marketLogo: price.marketLogo,
      price: price.price.toString(),
      currency: price.currency ?? 'USD',
      volume24h: price.volume24h,
    })),
    seo: seo ?? null,
    history,
    collection,
  };
};

export const getSkinDetailBySlug = async (slug: string): Promise<SkinDetailResponse> => {
  const pageData = await getSkinPageData(slug);
  const mapped = mapSkinPageData(pageData);

  if (!mapped) {
    return {
      skin: null,
      prices: [],
    };
  }

  const prices: SkinPriceRow[] = mapped.priceGroups.flatMap(group =>
    group.rows.map(row => ({
      marketSlug: row.marketSlug,
      marketName: row.marketName,
      marketLogo: row.marketLogo,
      price: row.price,
      currency: row.currency,
    })),
  );

  return {
    skin: mapped.skin,
    prices,
  };
};
