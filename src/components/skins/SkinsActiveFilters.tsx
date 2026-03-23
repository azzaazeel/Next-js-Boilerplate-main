import type { SkinsSearchParams } from '@/features/skins/types';
import { buildSkinsHref } from '@/features/skins/skins-href';
import { Link } from '@/libs/I18nNavigation';

export type SkinsFilterChip = {
  label: string;
  patch: Partial<SkinsSearchParams>;
};

type SkinsActiveFiltersProps = {
  params: SkinsSearchParams;
  chips: SkinsFilterChip[];
  clearLabel: string;
};

/**
 * Removable filter chips for `/skins` (P13).
 * @param props
 */
export function SkinsActiveFilters(props: SkinsActiveFiltersProps) {
  if (props.chips.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {props.chips.map(chip => (
        <Link
          key={`${chip.label}-${JSON.stringify(chip.patch)}`}
          href={buildSkinsHref(props.params, { ...chip.patch, page: undefined })}
          className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-medium text-gray-800 transition hover:border-gray-300"
        >
          <span>{chip.label}</span>
          <span className="text-gray-400" aria-hidden>
            ×
          </span>
        </Link>
      ))}
      <Link
        href="/skins"
        className="text-xs font-medium text-gray-500 underline-offset-2 hover:text-gray-800 hover:underline"
      >
        {props.clearLabel}
      </Link>
    </div>
  );
}
