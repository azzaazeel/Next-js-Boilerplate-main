/**
 * Badge showing a single price (e.g. on cards).
 * @param props
 * @param props.price
 * @param props.currency
 * @param props.className
 */
export function PriceBadge(props: {
  price: string;
  currency?: string;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-md bg-gray-100 px-2 py-0.5 text-sm font-medium text-gray-800 ${props.className ?? ''}`}
    >
      {props.price}
      {props.currency && <span className="ml-1 text-gray-600">{props.currency}</span>}
    </span>
  );
}
