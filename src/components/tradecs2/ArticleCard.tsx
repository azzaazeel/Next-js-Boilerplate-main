import { Link } from '@/libs/I18nNavigation';

/**
 * Card for a blog/guide article.
 * @param props
 * @param props.slug
 * @param props.title
 * @param props.intro
 * @param props.date
 */
export function ArticleCard(props: {
  slug: string;
  title: string;
  intro?: string;
  date?: string;
}) {
  return (
    <Link
      href={`/blog/${props.slug}`}
      className="block rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition hover:border-gray-300 hover:shadow-md"
    >
      <h3 className="font-semibold text-gray-900">{props.title}</h3>
      {props.intro && (
        <p className="mt-1 line-clamp-2 text-sm text-gray-600">{props.intro}</p>
      )}
      {props.date && (
        <time className="mt-2 block text-xs text-gray-500" dateTime={props.date}>
          {props.date}
        </time>
      )}
    </Link>
  );
}
