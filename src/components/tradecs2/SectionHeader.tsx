import { Link } from '@/libs/I18nNavigation';

/**
 * Section title with optional link.
 * @param props
 * @param props.title
 * @param props.href
 * @param props.linkLabel
 */
export function SectionHeader(props: {
  title: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-4 flex items-center justify-between">
      <h2 className="text-xl font-semibold text-gray-900">{props.title}</h2>
      {props.href && props.linkLabel && (
        <Link
          href={props.href}
          className="text-sm font-medium text-blue-600 hover:text-blue-800"
        >
          {props.linkLabel}
        </Link>
      )}
    </div>
  );
}
