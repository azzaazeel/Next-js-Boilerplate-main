import { MarketLogo } from './MarketLogo';

/** Row for price table. */
type PriceRow = {
  marketSlug: string;
  marketName: string;
  marketLogo: string | null;
  price: string;
  currency: string;
};

/**
 * Table comparing prices across markets for a skin/variant.
 * @param props
 * @param props.rows
 * @param props.emptyMessage
 */
export function PriceTable(props: {
  rows: PriceRow[];
  emptyMessage?: string;
}) {
  if (props.rows.length === 0) {
    return (
      <p className="rounded border border-gray-200 bg-gray-50 p-4 text-center text-gray-500">
        {props.emptyMessage ?? 'No prices available.'}
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200">
      <table className="w-full min-w-[320px] text-left text-sm">
        <thead className="border-b border-gray-200 bg-gray-50">
          <tr>
            <th className="px-4 py-3 font-medium text-gray-700">Market</th>
            <th className="px-4 py-3 font-medium text-gray-700">Price</th>
          </tr>
        </thead>
        <tbody>
          {props.rows.map(row => (
            <tr key={row.marketSlug} className="border-b border-gray-100 last:border-0">
              <td className="flex items-center gap-2 px-4 py-3">
                <MarketLogo src={row.marketLogo} name={row.marketName} size="sm" />
                <span className="font-medium text-gray-900">{row.marketName}</span>
              </td>
              <td className="px-4 py-3 text-gray-700">
                {row.price}
                {' '}
                {row.currency}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
