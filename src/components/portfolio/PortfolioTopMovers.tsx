import type { PortfolioValuationItemRow } from '@/features/portfolio/portfolio-mapper';
import { Link } from '@/libs/I18nNavigation';

/**
 * Short list of best / worst PnL lines (P15).
 * @param props
 * @param props.title
 * @param props.empty
 * @param props.items
 */
export function PortfolioTopMovers(props: {
  title: string;
  empty: string;
  items: PortfolioValuationItemRow[];
}) {
  if (props.items.length === 0) {
    return (
      <section className="rounded-2xl border border-gray-200 bg-white p-4">
        <h3 className="text-lg font-semibold text-gray-900">{props.title}</h3>
        <p className="mt-2 text-sm text-gray-500">{props.empty}</p>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-4">
      <h3 className="text-lg font-semibold text-gray-900">{props.title}</h3>
      <ul className="mt-3 space-y-2 text-sm">
        {props.items.map((row) => {
          const href
            = row.skinSlug && row.variantId != null
              ? `/skins/${row.skinSlug}#skin-variant-${row.variantId}`
              : '/skins';
          return (
            <li key={row.variantSlug} className="flex items-center justify-between gap-2">
              <Link href={href} className="truncate font-medium text-gray-800 underline-offset-2 hover:underline">
                {row.displayName}
              </Link>
              <span className="shrink-0 text-gray-600">
                {row.pnl != null ? row.pnl.toFixed(2) : '—'}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
