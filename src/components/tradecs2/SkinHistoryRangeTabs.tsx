import { Link } from '@/libs/I18nNavigation';

export type SkinHistoryRangeValue = 7 | 30 | 90 | 3650;

/**
 * Range switcher for skin price history; uses query `days=7|30|90|all` (R12).
 * @param props
 * @param props.slug
 * @param props.current
 * @param props.marketId
 * @param props.variantId
 * @param props.labels
 * @param props.labels.d7
 * @param props.labels.d30
 * @param props.labels.d90
 * @param props.labels.dall
 */
export function SkinHistoryRangeTabs(props: {
  slug: string;
  current: SkinHistoryRangeValue;
  marketId?: number;
  variantId?: number;
  labels: {
    d7: string;
    d30: string;
    d90: string;
    dall: string;
  };
}) {
  const items: { value: SkinHistoryRangeValue; label: string }[] = [
    { value: 7, label: props.labels.d7 },
    { value: 30, label: props.labels.d30 },
    { value: 90, label: props.labels.d90 },
    { value: 3650, label: props.labels.dall },
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => {
        const params = new URLSearchParams();
        params.set('days', item.value === 3650 ? 'all' : String(item.value));
        if (props.marketId != null) {
          params.set('marketId', String(props.marketId));
        }
        if (props.variantId != null) {
          params.set('variantId', String(props.variantId));
        }

        const href = `/skins/${props.slug}?${params.toString()}`;
        const active = item.value === props.current;

        return (
          <Link
            key={item.value}
            href={href}
            className={`rounded-full border px-3 py-1 text-sm text-gray-800 ${
              active
                ? 'border-gray-900 font-semibold'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </div>
  );
}
