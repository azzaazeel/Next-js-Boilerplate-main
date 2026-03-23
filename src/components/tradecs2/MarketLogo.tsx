import Image from 'next/image';

/**
 * Market logo with fallback initial.
 * @param props
 * @param props.src
 * @param props.name
 * @param props.size
 */
export function MarketLogo(props: {
  src: string | null;
  name: string;
  size?: 'sm' | 'md';
}) {
  const size = props.size === 'md' ? 32 : 24;
  const initial = props.name.slice(0, 1).toUpperCase();

  if (props.src) {
    return (
      <Image
        src={props.src}
        alt=""
        width={size}
        height={size}
        className="rounded object-contain"
      />
    );
  }

  return (
    <span
      className="flex items-center justify-center rounded bg-gray-200 text-xs font-medium text-gray-600"
      style={{ width: size, height: size }}
    >
      {initial}
    </span>
  );
}
