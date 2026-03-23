/**
 * Badge for trend direction (gain / loss / neutral).
 * @param props
 * @param props.direction
 * @param props.value
 * @param props.label
 */
export function TrendBadge(props: {
  direction: 'up' | 'down' | 'neutral';
  value: string;
  label?: string;
}) {
  const styles = {
    up: 'bg-emerald-100 text-emerald-800',
    down: 'bg-red-100 text-red-800',
    neutral: 'bg-gray-100 text-gray-700',
  };
  const arrow = props.direction === 'up' ? '↑' : props.direction === 'down' ? '↓' : '−';

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-sm font-medium ${styles[props.direction]}`}
      title={props.label}
    >
      <span aria-hidden>{arrow}</span>
      {props.value}
    </span>
  );
}
