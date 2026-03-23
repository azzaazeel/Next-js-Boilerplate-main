/**
 * Highlights cheapest market for the primary variant (labels from i18n).
 * @param props
 * @param props.marketName
 * @param props.price
 * @param props.currency
 * @param props.spreadPercent
 * @param props.kicker
 * @param props.spreadLabel
 */
export function SkinBestMarketCard(props: {
  marketName: string;
  price: string;
  currency: string;
  spreadPercent: string | null;
  kicker: string;
  spreadLabel: string;
}) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5">
      <div className="text-sm text-gray-600">{props.kicker}</div>
      <div className="mt-2 text-2xl font-bold text-gray-900">{props.marketName}</div>
      <div className="mt-2 text-lg text-gray-800">
        {props.price}
        {' '}
        {props.currency}
      </div>
      {props.spreadPercent
        ? (
            <div className="mt-2 text-sm text-gray-600">
              {props.spreadLabel}
              {': '}
              {props.spreadPercent}
              %
            </div>
          )
        : null}
    </section>
  );
}
