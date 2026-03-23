export function BlogRelatedLinks(props: {
  relatedSkins: string[];
  relatedMarkets: string[];
}) {
  if (props.relatedSkins.length === 0 && props.relatedMarkets.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto max-w-3xl rounded-2xl border border-gray-200 bg-white p-6">
      <h2 className="text-2xl font-semibold text-gray-900">Related links</h2>

      {props.relatedSkins.length > 0 && (
        <div className="mt-4">
          <div className="mb-2 text-sm font-medium text-gray-600">Skins</div>
          <div className="flex flex-wrap gap-3 text-sm">
            {props.relatedSkins.map(slug => (
              <a
                key={slug}
                href={`/skins/${slug}`}
                className="rounded-full border border-gray-200 px-3 py-1 text-gray-800 hover:border-gray-300"
              >
                {slug}
              </a>
            ))}
          </div>
        </div>
      )}

      {props.relatedMarkets.length > 0 && (
        <div className="mt-5">
          <div className="mb-2 text-sm font-medium text-gray-600">Markets</div>
          <div className="flex flex-wrap gap-3 text-sm">
            {props.relatedMarkets.map(slug => (
              <a
                key={slug}
                href={`/markets/${slug}`}
                className="rounded-full border border-gray-200 px-3 py-1 text-gray-800 hover:border-gray-300"
              >
                {slug}
              </a>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
