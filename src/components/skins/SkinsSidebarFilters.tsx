import type { FacetRow } from '@/features/skins/facet-queries';
import type { SkinsSearchParams } from '@/features/skins/types';
import { buildSkinsHref } from '@/features/skins/skins-href';
import { Link } from '@/libs/I18nNavigation';

type SkinsSidebarLabels = {
  nav_aria: string;
  heading_weapon: string;
  heading_rarity: string;
  heading_collection: string;
  more_values: string;
};

type SkinsSidebarFiltersProps = {
  params: SkinsSearchParams;
  facets: {
    weapons: FacetRow[];
    rarities: FacetRow[];
    collections: FacetRow[];
  };
  labels: SkinsSidebarLabels;
};

const FacetSection = (props: {
  title: string;
  rows: FacetRow[];
  params: SkinsSearchParams;
  paramKey: 'weapon' | 'rarity' | 'collection';
  moreLabel: string;
}) => {
  if (props.rows.length === 0) {
    return null;
  }

  const show = props.rows.slice(0, 12);

  return (
    <div className="space-y-2">
      <h3 className="text-xs font-semibold tracking-wide text-gray-500 uppercase">
        {props.title}
      </h3>
      <ul className="space-y-1 text-sm">
        {show.map((row) => {
          const active = props.params[props.paramKey] === row.value;
          return (
            <li key={`${props.paramKey}-${row.value}`}>
              <Link
                href={buildSkinsHref(props.params, {
                  [props.paramKey]: active ? undefined : row.value,
                  page: undefined,
                })}
                className={`flex items-center justify-between rounded-lg px-2 py-1.5 transition hover:bg-gray-50 ${
                  active ? 'bg-gray-100 font-medium text-gray-900' : 'text-gray-700'
                }`}
              >
                <span className="truncate">{row.value}</span>
                <span className="ml-2 shrink-0 text-xs text-gray-400">{row.count}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      {props.rows.length > 12 && (
        <p className="text-xs text-gray-400">{props.moreLabel}</p>
      )}
    </div>
  );
};

/**
 * Left column facets for `/skins` (P13).
 * @param props
 */
export function SkinsSidebarFilters(props: SkinsSidebarFiltersProps) {
  return (
    <nav
      className="space-y-6 rounded-2xl border border-gray-200 bg-white p-4"
      aria-label={props.labels.nav_aria}
    >
      <FacetSection
        title={props.labels.heading_weapon}
        rows={props.facets.weapons}
        params={props.params}
        paramKey="weapon"
        moreLabel={props.labels.more_values}
      />
      <FacetSection
        title={props.labels.heading_rarity}
        rows={props.facets.rarities}
        params={props.params}
        paramKey="rarity"
        moreLabel={props.labels.more_values}
      />
      <FacetSection
        title={props.labels.heading_collection}
        rows={props.facets.collections}
        params={props.params}
        paramKey="collection"
        moreLabel={props.labels.more_values}
      />
    </nav>
  );
}
