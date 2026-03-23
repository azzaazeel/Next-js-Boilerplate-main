import type { PortfolioValuationRaw } from './portfolio-queries';

export type PortfolioValuationItemRow = {
  variantSlug: string;
  displayName: string;
  skinSlug: string;
  variantId: number | null;
  quantity: number;
  buyPrice: number | null;
  buyCurrency: string;
  currentLowestPrice: number | null;
  currentAvgPrice: number | null;
  bestMarketName: string | null;
  costBasis: number | null;
  currentValue: number | null;
  pnl: number | null;
  pnlPercent: number | null;
  change7d: number | null;
};

export type MappedPortfolioValuation = {
  portfolio: PortfolioValuationRaw['portfolio'];
  items: PortfolioValuationItemRow[];
  summary: {
    totalCost: number;
    totalValue: number;
    totalPnl: number;
    totalPnlPercent: number;
    holdingsCount: number;
  };
  winners: PortfolioValuationItemRow[];
  losers: PortfolioValuationItemRow[];
};

const num = (v: string | null | undefined): number | null => {
  if (v == null || v === '') {
    return null;
  }
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

/**
 * Maps raw DB joins into valuation rows, summary, and top movers (P15).
 * @param data
 */
export const mapPortfolioValuation = (
  data: PortfolioValuationRaw,
): MappedPortfolioValuation => {
  const rows: PortfolioValuationItemRow[] = data.items.map((item) => {
    const variant = data.variants.find(v => v.variantSlug === item.variantSlug) ?? null;
    const aggregate = variant
      ? data.aggregates.find(a => a.variantId === variant.id) ?? null
      : null;
    const trend = variant
      ? data.trends.find(t => t.variantId === variant.id) ?? null
      : null;

    const quantity = item.quantity;
    const buyPrice = num(item.buyPrice?.toString() ?? null);
    const currentLowestPrice = num(aggregate?.lowestPrice?.toString() ?? null);
    const currentAvgPrice = num(aggregate?.avgPrice?.toString() ?? null);
    const change7d = num(trend?.change7d?.toString() ?? null);

    const bestMarketName
      = aggregate?.lowestMarketId != null
        ? data.lowestMarketNames.get(aggregate.lowestMarketId) ?? null
        : null;

    const costBasis = buyPrice !== null ? buyPrice * quantity : null;
    const currentValue = currentLowestPrice !== null ? currentLowestPrice * quantity : null;

    const pnl
      = costBasis !== null && currentValue !== null
        ? currentValue - costBasis
        : null;

    const pnlPercent
      = costBasis !== null && costBasis > 0 && pnl !== null
        ? (pnl / costBasis) * 100
        : null;

    return {
      variantSlug: item.variantSlug,
      displayName: variant?.displayName ?? item.variantSlug,
      skinSlug: variant?.skinSlug ?? '',
      variantId: variant?.id ?? null,
      quantity,
      buyPrice,
      buyCurrency: item.buyCurrency,
      currentLowestPrice,
      currentAvgPrice,
      bestMarketName,
      costBasis,
      currentValue,
      pnl,
      pnlPercent,
      change7d,
    };
  });

  const totalCost = rows.reduce((sum, row) => sum + (row.costBasis ?? 0), 0);
  const totalValue = rows.reduce((sum, row) => sum + (row.currentValue ?? 0), 0);
  const totalPnl = totalValue - totalCost;
  const totalPnlPercent = totalCost > 0 ? (totalPnl / totalCost) * 100 : 0;

  const withPnl = rows.filter(r => r.pnl !== null);
  const winners = [...withPnl].sort((a, b) => (b.pnl ?? 0) - (a.pnl ?? 0)).slice(0, 5);
  const losers = [...withPnl].sort((a, b) => (a.pnl ?? 0) - (b.pnl ?? 0)).slice(0, 5);

  return {
    portfolio: data.portfolio,
    items: rows,
    summary: {
      totalCost,
      totalValue,
      totalPnl,
      totalPnlPercent,
      holdingsCount: rows.length,
    },
    winners,
    losers,
  };
};
