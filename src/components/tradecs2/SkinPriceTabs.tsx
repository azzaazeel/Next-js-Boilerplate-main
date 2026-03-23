import type { ReactNode } from 'react';

type PriceRow = {
  marketName: string;
  marketSlug: string;
  price: string;
  currency: string;
  volume24h: number | null;
};

type PriceGroup = {
  variant: {
    id: number;
    displayName: string;
    variantSlug?: string;
  };
  rows: PriceRow[];
  cheapest: PriceRow | null;
};

export function SkinPriceTabs(props: {
  groups: PriceGroup[];
  labels: {
    sectionTitle: string;
    lowestLabel: string;
    marketColumn: string;
    priceColumn: string;
    volumeColumn: string;
    noPrices: string;
  };
  /** Extra UI per variant (e.g. watchlist + alerts), keyed by variant id. */
  variantExtras?: Record<number, ReactNode>;
}) {
  if (props.groups.length === 0) {
    return (
      <section className="mb-8">
        <p className="rounded border border-gray-200 bg-gray-50 p-4 text-center text-gray-500">
          {props.labels.noPrices}
        </p>
      </section>
    );
  }

  return (
    <section className="mb-8 space-y-6">
      <h2 className="text-xl font-semibold text-gray-900">{props.labels.sectionTitle}</h2>
      {props.groups.map(group => (
        <div
          key={group.variant.id}
          id={`skin-variant-${group.variant.id}`}
          className="scroll-mt-24 rounded-2xl border border-gray-200 bg-white p-4"
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="text-lg font-semibold text-gray-900">{group.variant.displayName}</h3>
            {group.cheapest
              ? (
                  <div className="text-sm text-gray-700">
                    {props.labels.lowestLabel}
                    {' '}
                    {group.cheapest.price}
                    {' '}
                    {group.cheapest.currency}
                    {' '}
                    —
                    {' '}
                    {group.cheapest.marketName}
                  </div>
                )
              : null}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[320px] text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="px-3 py-2 font-medium text-gray-700">
                    {props.labels.marketColumn}
                  </th>
                  <th className="px-3 py-2 font-medium text-gray-700">
                    {props.labels.priceColumn}
                  </th>
                  <th className="px-3 py-2 font-medium text-gray-700">
                    {props.labels.volumeColumn}
                  </th>
                </tr>
              </thead>
              <tbody>
                {group.rows.map(row => (
                  <tr
                    key={`${group.variant.id}-${row.marketSlug}`}
                    className="border-b border-gray-100 last:border-0"
                  >
                    <td className="px-3 py-2 text-gray-900">{row.marketName}</td>
                    <td className="px-3 py-2 text-gray-800">
                      {row.price}
                      {' '}
                      {row.currency}
                    </td>
                    <td className="px-3 py-2 text-gray-600">
                      {row.volume24h ?? '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {props.variantExtras?.[group.variant.id]
            ? (
                <div className="mt-4 space-y-3 border-t border-gray-100 pt-4">
                  {props.variantExtras[group.variant.id]}
                </div>
              )
            : null}
        </div>
      ))}
    </section>
  );
}
