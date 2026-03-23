type PriceRow = {
  marketName: string | null;
  marketSlug: string | null;
  logoUrl: string | null;
  price: string;
  currency: string;
  volume24h: number | null;
  liquidityScore: number | null;
};

type Group = {
  variant: {
    id: number;
    displayName: string;
  };
  aggregate: {
    lowestPrice: string | null;
    highestPrice: string | null;
    avgPrice: string | null;
    spreadPercent: string | null;
  } | null;
  rows: PriceRow[];
};

type SkinCompareTableProps = {
  groups: Group[];
};

export function SkinCompareTable(props: SkinCompareTableProps) {
  if (!props.groups.length) {
    return null;
  }

  return (
    <section className="space-y-8">
      {props.groups.map(group => (
        <div key={group.variant.id} className="rounded-2xl border border-gray-200 p-5">
          <div className="mb-5 space-y-2">
            <h2 className="text-xl font-semibold text-gray-900">
              {group.variant.displayName}
            </h2>

            {group.aggregate
              ? (
                  <div className="flex flex-wrap gap-3 text-sm text-gray-600">
                    <span>
                      Lowest:
                      {' '}
                      {group.aggregate.lowestPrice ?? '-'}
                    </span>
                    <span>
                      Highest:
                      {' '}
                      {group.aggregate.highestPrice ?? '-'}
                    </span>
                    <span>
                      Avg:
                      {' '}
                      {group.aggregate.avgPrice ?? '-'}
                    </span>
                    <span>
                      Spread:
                      {' '}
                      {group.aggregate.spreadPercent ?? '-'}
                      %
                    </span>
                  </div>
                )
              : null}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b text-gray-700">
                  <th className="py-2">Market</th>
                  <th className="py-2">Price</th>
                  <th className="py-2">24h Vol</th>
                  <th className="py-2">Liquidity</th>
                </tr>
              </thead>
              <tbody>
                {group.rows.map(row => (
                  <tr
                    key={`${group.variant.id}-${row.marketSlug ?? 'unknown'}`}
                    className="border-b last:border-0"
                  >
                    <td className="py-3">{row.marketName ?? '-'}</td>
                    <td className="py-3 font-medium">
                      {row.price}
                      {' '}
                      {row.currency}
                    </td>
                    <td className="py-3">{row.volume24h ?? '-'}</td>
                    <td className="py-3">{row.liquidityScore ?? '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </section>
  );
}
