type PortfolioSummaryCardsLabels = {
  total_cost: string;
  current_value: string;
  unrealized_pnl: string;
  pnl_percent: string;
  holdings_count: string;
};

/** Summary metrics for `/account/portfolio` (P15). */
export function PortfolioSummaryCards(props: {
  totalCost: number;
  totalValue: number;
  totalPnl: number;
  totalPnlPercent: number;
  holdingsCount: number;
  labels: PortfolioSummaryCardsLabels;
}) {
  const cards = [
    { label: props.labels.total_cost, value: props.totalCost.toFixed(2), isPercent: false },
    { label: props.labels.current_value, value: props.totalValue.toFixed(2), isPercent: false },
    { label: props.labels.unrealized_pnl, value: props.totalPnl.toFixed(2), isPercent: false },
    { label: props.labels.pnl_percent, value: props.totalPnlPercent.toFixed(2), isPercent: true },
    { label: props.labels.holdings_count, value: String(props.holdingsCount), isPercent: false },
  ];

  return (
    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {cards.map(card => (
        <div
          key={card.label}
          className="rounded-2xl border border-gray-200 bg-white p-5"
        >
          <div className="text-sm text-gray-500">{card.label}</div>
          <div className="mt-2 text-2xl font-bold text-gray-900">
            {card.isPercent ? `${card.value}%` : card.value}
          </div>
        </div>
      ))}
    </section>
  );
}
