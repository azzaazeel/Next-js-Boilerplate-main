import Link from 'next/link';

type ArticleCTAProps = {
  href: string;
  title: string;
  description?: string;
};

export const ArticleCTA = (props: ArticleCTAProps) => {
  return (
    <div className="my-8 rounded-2xl border border-gray-200 p-6">
      <h3 className="text-xl font-semibold text-gray-900">{props.title}</h3>
      {props.description && (
        <p className="mt-2 text-sm text-gray-600">
          {props.description}
        </p>
      )}
      <Link
        href={props.href}
        className="mt-4 inline-flex rounded-xl border border-gray-900 px-4 py-2 text-sm font-medium text-gray-900"
      >
        Explore now
      </Link>
    </div>
  );
};
