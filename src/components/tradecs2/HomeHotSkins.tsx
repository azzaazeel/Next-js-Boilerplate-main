import type { HomeHotSkin } from '@/features/home/types';
import { Link } from '@/libs/I18nNavigation';

/**
 * Homepage block driven by `variant_trends.hot_score`.
 * @param props
 * @param props.items
 * @param props.changeLabel
 * @param props.hotScoreLabel
 * @param props.emptyMessage
 */
export function HomeHotSkins(props: {
  items: HomeHotSkin[];
  changeLabel: string;
  hotScoreLabel: string;
  emptyMessage: string;
}) {
  if (props.items.length === 0) {
    return (
      <p className="text-sm text-gray-500">{props.emptyMessage}</p>
    );
  }

  return (
    <div className="contents">
      {props.items.map(item => (
        <Link
          key={item.variantId}
          href={`/skins/${item.skinSlug}`}
          className="flex flex-col rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition hover:border-gray-300 hover:shadow-md"
        >
          <div className="font-semibold text-gray-900">{item.fullName}</div>
          <div className="mt-2 text-sm text-gray-600">
            {props.changeLabel}
            {': '}
            {item.change7d != null
              ? `${item.change7d >= 0 ? '+' : ''}${item.change7d.toFixed(1)}%`
              : '—'}
          </div>
          <div className="mt-1 text-sm text-gray-600">
            {props.hotScoreLabel}
            {': '}
            {item.hotScore != null ? item.hotScore.toFixed(1) : '—'}
          </div>
        </Link>
      ))}
    </div>
  );
}
