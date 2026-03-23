import type { SearchGroupedView } from '@/features/search/search-mapper';
import type { SearchResultItem } from '@/features/search/search-types';
import { Link } from '@/libs/I18nNavigation';

type SearchGroupedLabels = {
  best_match: string;
  group_skin: string;
  group_market: string;
  group_collection: string;
  group_article: string;
  no_results: string;
  hint_skins: string;
  hint_markets: string;
  hint_blog: string;
  query_short: string;
};

const groupLabel = (
  type: SearchResultItem['type'],
  labels: SearchGroupedLabels,
) => {
  switch (type) {
    case 'skin':
      return labels.group_skin;
    case 'market':
      return labels.group_market;
    case 'collection':
      return labels.group_collection;
    case 'article':
      return labels.group_article;
    default:
      return type;
  }
};

const hrefFor = (item: SearchResultItem) => {
  if (item.type === 'skin') {
    return `/skins/${item.slug}`;
  }
  if (item.type === 'market') {
    return `/markets/${item.slug}`;
  }
  if (item.type === 'collection') {
    return `/collections/${item.slug}`;
  }
  return `/blog/${item.slug}`;
};

const ResultRow = (props: { item: SearchResultItem }) => {
  return (
    <Link
      href={hrefFor(props.item)}
      className="flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-4 transition hover:border-gray-300 hover:shadow-sm"
    >
      {props.item.imageUrl
        ? (
            <img
              src={props.item.imageUrl}
              alt={props.item.title}
              className="h-12 w-12 rounded-lg object-contain"
            />
          )
        : (
            <div className="h-12 w-12 shrink-0 rounded-lg bg-gray-100" />
          )}

      <div className="min-w-0">
        <div className="text-xs text-gray-500 uppercase">{props.item.type}</div>
        <div className="truncate text-sm font-medium text-gray-900">
          {props.item.title}
        </div>
        {props.item.description
          ? (
              <p className="mt-0.5 line-clamp-2 text-xs text-gray-600">
                {props.item.description}
              </p>
            )
          : null}
      </div>
    </Link>
  );
};

/**
 * Renders best match, then grouped sections (P13 #8–#11).
 * @param props
 * @param props.view
 * @param props.query
 * @param props.labels
 */
export function SearchGroupedResults(props: {
  view: SearchGroupedView;
  query: string;
  labels: SearchGroupedLabels;
}) {
  const { view, query, labels } = props;

  if (!query || query.length < 2) {
    return (
      <p className="mt-6 text-sm text-gray-500">{labels.query_short}</p>
    );
  }

  if (!view.topResult && view.groups.length === 0) {
    return (
      <div className="mt-6 space-y-4 rounded-2xl border border-gray-200 bg-gray-50/80 p-6">
        <p className="text-sm text-gray-700">{labels.no_results}</p>
        <ul className="flex flex-wrap gap-3 text-sm text-blue-700">
          <li>
            <Link href="/skins" className="underline">
              {labels.hint_skins}
            </Link>
          </li>
          <li>
            <Link href="/markets" className="underline">
              {labels.hint_markets}
            </Link>
          </li>
          <li>
            <Link href="/blog" className="underline">
              {labels.hint_blog}
            </Link>
          </li>
        </ul>
      </div>
    );
  }

  return (
    <div className="mt-6 space-y-8">
      {view.topResult
        ? (
            <section className="space-y-3">
              <h2 className="text-sm font-semibold tracking-wide text-gray-500 uppercase">
                {labels.best_match}
              </h2>
              <ResultRow item={view.topResult} />
            </section>
          )
        : null}

      {view.groups.map(group => (
        <section key={group.type} className="space-y-3">
          <h2 className="text-sm font-semibold tracking-wide text-gray-500 uppercase">
            {groupLabel(group.type, labels)}
            {' '}
            <span className="font-normal text-gray-400">
              (
              {group.items.length}
              )
            </span>
          </h2>
          <div className="space-y-2">
            {group.items.map(item => (
              <ResultRow key={`${item.type}-${item.slug}`} item={item} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
