import type { SkinBadge } from '@/features/skins/types';
import Image from 'next/image';
import { Link } from '@/libs/I18nNavigation';

const BADGE_STYLE: Record<SkinBadge, string> = {
  rising: 'border border-emerald-100 bg-emerald-50 text-emerald-900',
  falling: 'border border-rose-100 bg-rose-50 text-rose-900',
  high_spread: 'border border-amber-100 bg-amber-50 text-amber-950',
  hot: 'border border-orange-100 bg-orange-50 text-orange-950',
};

type SkinCardBadgeLabels = Partial<Record<SkinBadge, string>>;

type SkinCardMetricLabels = {
  best_variant: string;
  change_7d: string;
  spread: string;
  volume_24h: string;
};

/**
 * Card for a skin in list/grid (image, name, price hint, optional discovery metrics).
 * @param props
 * @param props.slug
 * @param props.name
 * @param props.imageUrl
 * @param props.rarity
 * @param props.priceHint
 * @param props.noImageLabel
 * @param props.badgeLabels
 * @param props.badges
 * @param props.metricLabels
 * @param props.bestVariantName
 * @param props.change7dLabel
 * @param props.spreadLabel
 * @param props.volume24hLabel
 */
export function SkinCard(props: {
  slug: string;
  name: string;
  imageUrl: string | null;
  rarity?: string;
  priceHint?: string;
  noImageLabel?: string;
  badgeLabels?: SkinCardBadgeLabels;
  badges?: SkinBadge[];
  metricLabels?: SkinCardMetricLabels;
  bestVariantName?: string | null;
  change7dLabel?: string | null;
  spreadLabel?: string | null;
  volume24hLabel?: string | null;
}) {
  const showDiscovery
    = (props.badges && props.badges.length > 0 && props.badgeLabels)
      || (props.metricLabels && props.bestVariantName)
      || (props.metricLabels && props.change7dLabel)
      || (props.metricLabels && props.spreadLabel)
      || (props.metricLabels && props.volume24hLabel);

  return (
    <Link
      href={`/skins/${props.slug}`}
      className="block rounded-lg border border-gray-200 bg-white p-3 shadow-sm transition hover:border-gray-300 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-gray-100">
        {props.imageUrl
          ? (
              <Image
                src={props.imageUrl}
                alt={props.name}
                fill
                className="object-contain"
                sizes="(max-width: 768px) 50vw, 200px"
              />
            )
          : (
              <div className="flex h-full items-center justify-center px-2 text-center text-xs text-gray-400">
                {props.noImageLabel ?? '\u00A0'}
              </div>
            )}
      </div>
      <h3 className="mt-2 truncate font-medium text-gray-900">{props.name}</h3>
      {props.rarity && (
        <span className="mt-1 inline-block text-xs text-gray-500">{props.rarity}</span>
      )}
      {props.badges && props.badges.length > 0 && props.badgeLabels && (
        <div className="mt-2 flex flex-wrap gap-1">
          {props.badges.map((badge) => {
            const label = props.badgeLabels?.[badge];
            if (!label) {
              return null;
            }
            return (
              <span
                key={badge}
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${BADGE_STYLE[badge]}`}
              >
                {label}
              </span>
            );
          })}
        </div>
      )}
      {props.priceHint && (
        <p className="mt-1 text-sm font-medium text-gray-700">{props.priceHint}</p>
      )}
      {showDiscovery && props.metricLabels && (
        <dl className="mt-2 space-y-0.5 text-xs text-gray-600">
          {props.bestVariantName && (
            <div className="flex justify-between gap-2">
              <dt className="shrink-0 text-gray-400">{props.metricLabels.best_variant}</dt>
              <dd className="truncate text-right text-gray-800">{props.bestVariantName}</dd>
            </div>
          )}
          {props.change7dLabel && (
            <div className="flex justify-between gap-2">
              <dt className="shrink-0 text-gray-400">{props.metricLabels.change_7d}</dt>
              <dd className="text-gray-800 tabular-nums">{props.change7dLabel}</dd>
            </div>
          )}
          {props.spreadLabel && (
            <div className="flex justify-between gap-2">
              <dt className="shrink-0 text-gray-400">{props.metricLabels.spread}</dt>
              <dd className="text-gray-800 tabular-nums">{props.spreadLabel}</dd>
            </div>
          )}
          {props.volume24hLabel && (
            <div className="flex justify-between gap-2">
              <dt className="shrink-0 text-gray-400">{props.metricLabels.volume_24h}</dt>
              <dd className="text-gray-800 tabular-nums">{props.volume24hLabel}</dd>
            </div>
          )}
        </dl>
      )}
    </Link>
  );
}
