import type { SearchResultType } from './search-types';

/**
 * Text match score: exact > prefix > contains (P13 #9).
 * @param title
 * @param query
 */
export const scoreTextMatch = (title: string, query: string) => {
  const t = title.toLowerCase().trim();
  const q = query.toLowerCase().trim();
  if (!q) {
    return 0;
  }
  if (t === q) {
    return 100;
  }
  if (t.startsWith(q)) {
    return 80;
  }
  if (t.includes(q)) {
    return 60;
  }
  return 40;
};

const entityBoost: Record<SearchResultType, number> = {
  skin: 8,
  collection: 6,
  market: 5,
  article: 4,
};

export type RankableSearchHit = {
  type: SearchResultType;
  title: string;
  slug: string;
  hotScore?: number | null;
};

/**
 * Combines text match, entity family, exact slug/name alignment, and optional hotScore boost (P13 / R13).
 * @param hit
 * @param query
 */
export const scoreSearchHit = (hit: RankableSearchHit, query: string) => {
  const q = query.trim();
  let score = scoreTextMatch(hit.title, q) + entityBoost[hit.type] * 0.5;

  const t = hit.title.toLowerCase();
  const qq = q.toLowerCase();
  if (t === qq) {
    score += 12;
  }

  if (hit.type === 'market' && hit.slug.replace(/-/g, '') === qq.replace(/\s+/g, '')) {
    score += 25;
  }

  if (hit.hotScore != null && Number.isFinite(hit.hotScore)) {
    score += Math.min(hit.hotScore / 15, 8);
  }

  return score;
};
