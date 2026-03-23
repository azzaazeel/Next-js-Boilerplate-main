import { getRelatedArticlesForEntity } from '@/features/related/related-queries';

export const RelatedArticlesBlock = (props: {
  entityType: 'skin' | 'market' | 'collection';
  slug: string;
}) => {
  const items = getRelatedArticlesForEntity(props.entityType, props.slug);

  if (items.length === 0) {
    return null;
  }

  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-semibold text-gray-900">Related articles</h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.map(item => (
          <a
            key={item.slug}
            href={`/blog/${item.slug}`}
            className="rounded-2xl border border-gray-200 bg-white p-4 transition hover:border-gray-300 hover:shadow-sm"
          >
            <div className="text-xs tracking-wide text-gray-500 uppercase">
              {item.category}
            </div>
            <h3 className="mt-1 text-sm font-semibold text-gray-900">
              {item.title}
            </h3>
            <p className="mt-2 line-clamp-3 text-xs text-gray-600">
              {item.description}
            </p>
          </a>
        ))}
      </div>
    </section>
  );
};
