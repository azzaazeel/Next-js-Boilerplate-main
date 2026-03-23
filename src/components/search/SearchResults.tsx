import type { SearchResultItem } from '@/features/search/search-types';

const SearchResultCard = (props: { item: SearchResultItem }) => {
  const href
    = props.item.type === 'skin'
      ? `/skins/${props.item.slug}`
      : props.item.type === 'market'
        ? `/markets/${props.item.slug}`
        : props.item.type === 'collection'
          ? `/collections/${props.item.slug}`
          : `/blog/${props.item.slug}`;

  return (
    <a
      href={href}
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
            <div className="h-12 w-12 rounded-lg bg-gray-100" />
          )}

      <div>
        <div className="text-xs text-gray-500 uppercase">{props.item.type}</div>
        <div className="text-sm font-medium text-gray-900">{props.item.title}</div>
        {props.item.description && (
          <p className="line-clamp-2 text-xs text-gray-600">{props.item.description}</p>
        )}
      </div>
    </a>
  );
};

export const SearchResults = (props: { results: SearchResultItem[] }) => {
  if (props.results.length === 0) {
    return (
      <div className="mt-6 rounded-2xl border border-gray-200 p-8 text-center text-sm text-gray-500">
        No results found.
      </div>
    );
  }

  return (
    <section className="mt-6 space-y-3">
      {props.results.map(item => (
        <SearchResultCard key={`${item.type}-${item.slug}`} item={item} />
      ))}
    </section>
  );
};
