import type { PortfolioValuationItemRow } from '@/features/portfolio/portfolio-mapper';
import { Link } from '@/libs/I18nNavigation';
import { DeletePortfolioItemButton } from './DeletePortfolioItemButton';

type PortfolioHoldingsTableLabels = {
  empty: string;
  col_variant: string;
  col_qty: string;
  col_buy: string;
  col_current: string;
  col_cost: string;
  col_value: string;
  col_pnl: string;
  col_7d: string;
  col_best_market: string;
  col_actions: string;
  delete: string;
  delete_busy: string;
};

/**
 * Holdings table with remove action (P15).
 * @param props
 * @param props.items
 * @param props.labels
 */
export function PortfolioHoldingsTable(props: {
  items: PortfolioValuationItemRow[];
  labels: PortfolioHoldingsTableLabels;
}) {
  if (props.items.length === 0) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-gray-50 p-8 text-center text-sm text-gray-500">
        {props.labels.empty}
      </div>
    );
  }

  return (
    <section className="overflow-x-auto rounded-2xl border border-gray-200 bg-white p-5">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="py-2 font-medium text-gray-700">{props.labels.col_variant}</th>
            <th className="py-2 font-medium text-gray-700">{props.labels.col_qty}</th>
            <th className="py-2 font-medium text-gray-700">{props.labels.col_buy}</th>
            <th className="py-2 font-medium text-gray-700">{props.labels.col_current}</th>
            <th className="py-2 font-medium text-gray-700">{props.labels.col_best_market}</th>
            <th className="py-2 font-medium text-gray-700">{props.labels.col_cost}</th>
            <th className="py-2 font-medium text-gray-700">{props.labels.col_value}</th>
            <th className="py-2 font-medium text-gray-700">{props.labels.col_pnl}</th>
            <th className="py-2 font-medium text-gray-700">{props.labels.col_7d}</th>
            <th className="py-2 font-medium text-gray-700">{props.labels.col_actions}</th>
          </tr>
        </thead>
        <tbody>
          {props.items.map((row) => {
            const href
              = row.skinSlug && row.variantId != null
                ? `/skins/${row.skinSlug}#skin-variant-${row.variantId}`
                : '/skins';
            return (
              <tr key={row.variantSlug} className="border-b border-gray-100 last:border-0">
                <td className="py-3">
                  <Link
                    href={href}
                    className="font-medium text-gray-900 underline-offset-2 hover:underline"
                  >
                    {row.displayName}
                  </Link>
                </td>
                <td className="py-3 text-gray-800">{row.quantity}</td>
                <td className="py-3 text-gray-700">
                  {row.buyPrice != null ? row.buyPrice.toFixed(2) : '—'}
                </td>
                <td className="py-3 text-gray-700">
                  {row.currentLowestPrice != null ? row.currentLowestPrice.toFixed(2) : '—'}
                </td>
                <td className="py-3 text-gray-600">
                  {row.bestMarketName ?? '—'}
                </td>
                <td className="py-3 text-gray-700">
                  {row.costBasis != null ? row.costBasis.toFixed(2) : '—'}
                </td>
                <td className="py-3 text-gray-700">
                  {row.currentValue != null ? row.currentValue.toFixed(2) : '—'}
                </td>
                <td className="py-3 text-gray-700">
                  {row.pnl != null ? row.pnl.toFixed(2) : '—'}
                  {row.pnlPercent != null ? ` (${row.pnlPercent.toFixed(2)}%)` : ''}
                </td>
                <td className="py-3 text-gray-700">
                  {row.change7d != null ? `${row.change7d.toFixed(2)}%` : '—'}
                </td>
                <td className="py-3">
                  <DeletePortfolioItemButton
                    variantSlug={row.variantSlug}
                    label={props.labels.delete}
                    busyLabel={props.labels.delete_busy}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
