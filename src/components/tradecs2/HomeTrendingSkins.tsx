import type { HomeTrendingSkin } from '@/features/home/types';
import Image from 'next/image';
import { Link } from '@/libs/I18nNavigation';

export function HomeTrendingSkins(props: {
  items: HomeTrendingSkin[];
  emptyMessage: string;
}) {
  if (props.items.length === 0) {
    return (
      <p className="col-span-full text-sm text-gray-500">
        {props.emptyMessage}
      </p>
    );
  }

  return (
    <>
      {props.items.map(item => (
        <Link
          key={item.slug}
          href={`/skins/${item.slug}`}
          className="flex flex-col rounded-lg border border-gray-200 bg-white p-3 shadow-sm transition hover:border-gray-300 hover:shadow-md"
        >
          <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-gray-100">
            {item.imageUrl
              ? (
                  <Image
                    src={item.imageUrl}
                    alt={item.fullName}
                    fill
                    className="object-contain"
                    sizes="(max-width: 768px) 50vw, 200px"
                  />
                )
              : (
                  <div className="flex h-full items-center justify-center text-xs text-gray-400">
                    No image
                  </div>
                )}
          </div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <p className="flex-1 truncate text-sm font-medium text-gray-900">
              {item.fullName}
            </p>
            {item.change7d != null && (
              <span
                className={`text-xs font-semibold ${
                  item.change7d >= 0 ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {item.change7d >= 0 ? '+' : ''}
                {item.change7d.toFixed(1)}
                %
              </span>
            )}
          </div>
          {item.lowestPrice != null && (
            <p className="mt-1 text-xs text-gray-700">
              From
              {' '}
              {item.lowestPrice.toFixed(2)}
              {' '}
              USD
            </p>
          )}
        </Link>
      ))}
    </>
  );
}
