import Image from 'next/image';

type SkinHeaderProps = {
  skin: {
    fullName: string;
    weapon: string;
    rarity: string;
    collection: string | null;
    collectionSlug?: string | null;
    imageUrl: string | null;
  };
};

export function SkinHeader(props: SkinHeaderProps) {
  const image = props.skin.imageUrl;

  return (
    <section className="mb-6">
      <div className="flex flex-col gap-6 md:flex-row">
        <div className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-4">
          {image
            ? (
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-gray-50">
                  <Image
                    src={image}
                    alt={props.skin.fullName}
                    fill
                    className="object-contain"
                    sizes="(max-width: 768px) 100vw, 320px"
                  />
                </div>
              )
            : (
                <div className="aspect-[4/3] w-full rounded-xl bg-gray-100" />
              )}
        </div>

        <div className="space-y-3">
          <h1 className="text-3xl font-bold text-gray-900">{props.skin.fullName}</h1>
          <div className="flex flex-wrap gap-2 text-sm">
            <span className="rounded-full border border-gray-200 px-3 py-1 text-gray-800">
              {props.skin.weapon}
            </span>
            <span className="rounded-full border border-gray-200 px-3 py-1 text-gray-800">
              {props.skin.rarity}
            </span>
            {props.skin.collection
              ? (
                  props.skin.collectionSlug
                    ? (
                        <a
                          href={`/collections/${props.skin.collectionSlug}`}
                          className="rounded-full border border-gray-200 px-3 py-1 text-gray-800 hover:border-gray-300"
                        >
                          {props.skin.collection}
                        </a>
                      )
                    : (
                        <span className="rounded-full border border-gray-200 px-3 py-1 text-gray-800">
                          {props.skin.collection}
                        </span>
                      )
                )
              : null}
          </div>
        </div>
      </div>
    </section>
  );
}
