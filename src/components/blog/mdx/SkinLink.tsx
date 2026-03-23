import Link from 'next/link';

export const SkinLink = (props: { slug: string; label?: string }) => {
  return (
    <Link
      href={`/skins/${props.slug}`}
      className="my-6 block rounded-2xl border border-gray-200 p-4 transition hover:border-gray-300 hover:shadow-sm"
    >
      <div className="text-xs tracking-wide text-gray-500 uppercase">Skin page</div>
      <div className="mt-1 text-base font-semibold text-gray-900">
        {props.label ?? props.slug}
      </div>
      <div className="mt-2 text-sm text-gray-600">
        View prices, variants and history for this skin.
      </div>
    </Link>
  );
};
