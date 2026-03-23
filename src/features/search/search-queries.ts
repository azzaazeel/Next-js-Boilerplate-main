import type { SearchGroupedView } from './search-mapper';
import type { SearchResultItem } from './search-types';
import { eq, ilike, inArray, sql } from 'drizzle-orm';
import { getAllBlogPosts } from '@/features/blog/blog-queries';
import { db } from '@/libs/DB';
import {
  collectionsSchema,
  marketsSchema,
  skinsSchema,
  skinVariantsSchema,
  variantTrendsSchema,
} from '@/models/Schema';
import { mapSearchResultsToGrouped } from './search-mapper';
import { scoreSearchHit } from './search-ranking';

const resultKey = (item: SearchResultItem) => `${item.type}:${item.slug}`;

const fetchSkinHotScores = async (slugs: string[]) => {
  if (slugs.length === 0) {
    return new Map<string, number>();
  }

  const rows = await db
    .select({
      slug: skinsSchema.slug,
      maxHot: sql<string | null>`max(cast(${variantTrendsSchema.hotScore} as numeric))`,
    })
    .from(skinsSchema)
    .innerJoin(
      skinVariantsSchema,
      eq(skinVariantsSchema.skinId, skinsSchema.id),
    )
    .leftJoin(
      variantTrendsSchema,
      eq(variantTrendsSchema.variantId, skinVariantsSchema.id),
    )
    .where(inArray(skinsSchema.slug, slugs))
    .groupBy(skinsSchema.slug);

  const map = new Map<string, number>();
  for (const row of rows) {
    const n = Number(row.maxHot);
    if (Number.isFinite(n)) {
      map.set(row.slug, n);
    }
  }
  return map;
};

const buildFlatResults = async (q: string): Promise<SearchResultItem[]> => {
  const query = `%${q}%`;

  const [skinRows, marketRows, collectionRows] = await Promise.all([
    db
      .select({
        slug: skinsSchema.slug,
        fullName: skinsSchema.fullName,
        imageUrl: skinsSchema.image,
      })
      .from(skinsSchema)
      .where(ilike(skinsSchema.fullName, query))
      .limit(12),
    db
      .select({
        slug: marketsSchema.slug,
        name: marketsSchema.name,
        logoUrl: marketsSchema.logo,
      })
      .from(marketsSchema)
      .where(ilike(marketsSchema.name, query))
      .limit(12),
    db
      .select({
        slug: collectionsSchema.slug,
        name: collectionsSchema.name,
      })
      .from(collectionsSchema)
      .where(ilike(collectionsSchema.name, query))
      .limit(12),
  ]);

  const blogRows = getAllBlogPosts()
    .filter((post) => {
      const lower = q.toLowerCase();
      return (
        post.title.toLowerCase().includes(lower)
        || post.description.toLowerCase().includes(lower)
      );
    })
    .slice(0, 12);

  const hotBySlug = await fetchSkinHotScores(skinRows.map(r => r.slug));

  const results: SearchResultItem[] = [
    ...skinRows.map(row => ({
      type: 'skin' as const,
      slug: row.slug,
      title: row.fullName,
      imageUrl: row.imageUrl,
      extra: {
        hotScore: hotBySlug.get(row.slug) ?? null,
      },
    })),
    ...marketRows.map(row => ({
      type: 'market' as const,
      slug: row.slug,
      title: row.name,
      imageUrl: row.logoUrl,
    })),
    ...collectionRows.map(row => ({
      type: 'collection' as const,
      slug: row.slug,
      title: row.name,
    })),
    ...blogRows.map(post => ({
      type: 'article' as const,
      slug: post.slug,
      title: post.title,
      description: post.description,
    })),
  ];

  return results;
};

const rankResults = (
  items: SearchResultItem[],
  q: string,
): { items: SearchResultItem[]; scores: Map<string, number> } => {
  const scores = new Map<string, number>();
  for (const item of items) {
    const hot
      = item.extra && typeof item.extra.hotScore === 'number'
        ? item.extra.hotScore
        : null;
    const s = scoreSearchHit(
      {
        type: item.type,
        title: item.title,
        slug: item.slug,
        hotScore: hot,
      },
      q,
    );
    scores.set(resultKey(item), s);
  }

  const sorted = [...items].sort(
    (a, b) => (scores.get(resultKey(b)) ?? 0) - (scores.get(resultKey(a)) ?? 0),
  );

  return { items: sorted, scores };
};

/**
 * Flat list sorted by relevance (autocomplete / legacy API).
 * @param q
 */
export const searchAll = async (q: string): Promise<SearchResultItem[]> => {
  if (!q || q.length < 2) {
    return [];
  }

  const flat = await buildFlatResults(q);
  const { items } = rankResults(flat, q);
  return items;
};

/**
 * Grouped + optional top match for `/search` page (P13).
 * @param q
 */
export const searchGrouped = async (q: string): Promise<SearchGroupedView> => {
  if (!q || q.length < 2) {
    return { topResult: null, groups: [] };
  }

  const flat = await buildFlatResults(q);
  const { items, scores } = rankResults(flat, q);
  return mapSearchResultsToGrouped(items, scores);
};
