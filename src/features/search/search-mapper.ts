import type { SearchResultItem, SearchResultType } from './search-types';

export type SearchGroup = {
  type: SearchResultType;
  items: SearchResultItem[];
};

export type SearchGroupedView = {
  /** Strongest match across all types when score clears threshold. */
  topResult: SearchResultItem | null;
  groups: SearchGroup[];
};

const GROUP_ORDER: SearchResultType[] = [
  'skin',
  'market',
  'collection',
  'article',
];

const TOP_RESULT_MIN_SCORE = 62;

/**
 * Maps flat ranked items into top match + grouped sections (R13 #3).
 * @param items
 * @param scores
 */
export const mapSearchResultsToGrouped = (
  items: SearchResultItem[],
  scores: Map<string, number>,
): SearchGroupedView => {
  if (items.length === 0) {
    return { topResult: null, groups: [] };
  }

  const key = (item: SearchResultItem) => `${item.type}:${item.slug}`;
  const sorted = [...items].sort(
    (a, b) => (scores.get(key(b)) ?? 0) - (scores.get(key(a)) ?? 0),
  );

  const best = sorted[0]!;
  const bestScore = scores.get(key(best)) ?? 0;
  const topResult = bestScore >= TOP_RESULT_MIN_SCORE ? best : null;

  const usedSlugs = new Set<string>();
  if (topResult) {
    usedSlugs.add(key(topResult));
  }

  const byType = new Map<SearchResultType, SearchResultItem[]>();
  for (const item of sorted) {
    const k = key(item);
    if (usedSlugs.has(k)) {
      continue;
    }
    const list = byType.get(item.type) ?? [];
    list.push(item);
    byType.set(item.type, list);
  }

  const groups: SearchGroup[] = [];
  for (const type of GROUP_ORDER) {
    const groupItems = byType.get(type);
    if (groupItems && groupItems.length > 0) {
      groups.push({ type, items: groupItems });
    }
  }

  return { topResult, groups };
};
