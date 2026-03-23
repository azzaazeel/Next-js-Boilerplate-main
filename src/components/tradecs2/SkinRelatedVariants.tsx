/**
 * In-page anchors to variant price blocks (`#skin-variant-{id}`).
 * @param props
 * @param props.title
 * @param props.variants
 */
export function SkinRelatedVariants(props: {
  title: string;
  variants: { id: number; displayName: string }[];
}) {
  if (props.variants.length <= 1) {
    return null;
  }

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold text-gray-900">{props.title}</h2>
      <div className="flex flex-wrap gap-2">
        {props.variants.map(variant => (
          <a
            key={variant.id}
            href={`#skin-variant-${variant.id}`}
            className="rounded-full border border-gray-200 px-3 py-1 text-sm text-gray-800 hover:border-gray-300"
          >
            {variant.displayName}
          </a>
        ))}
      </div>
    </section>
  );
}
