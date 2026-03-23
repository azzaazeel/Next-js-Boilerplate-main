import type { Metadata } from 'next';
import type { SkinsFilterChip } from '@/components/skins/SkinsActiveFilters';
import type { SkinsSearchParams } from '@/features/skins/types';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { SkinsActiveFilters } from '@/components/skins/SkinsActiveFilters';
import { SkinsSidebarFilters } from '@/components/skins/SkinsSidebarFilters';
import { SectionHeader, SkinCard } from '@/components/tradecs2';
import { getSkinsFacets } from '@/features/skins/facet-queries';
import { listSkins } from '@/features/skins/queries';
import { Link } from '@/libs/I18nNavigation';

type SkinsPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<SkinsSearchParams>;
};

const formatSignedPercent = (raw: string | null) => {
  const n = raw != null && raw !== '' ? Number(raw) : Number.NaN;
  if (!Number.isFinite(n)) {
    return null;
  }
  const sign = n > 0 ? '+' : '';
  return `${sign}${n.toFixed(1)}%`;
};

const formatUnsignedPercent = (raw: string | null) => {
  const n = raw != null && raw !== '' ? Number(raw) : Number.NaN;
  if (!Number.isFinite(n)) {
    return null;
  }
  return `${n.toFixed(1)}%`;
};

type SkinsPaginationProps = {
  page: number;
  totalPages: number;
  params: SkinsSearchParams;
  labels: { prev: string; next: string; page_of: string };
};

const SkinsPagination = (props: SkinsPaginationProps) => {
  if (props.totalPages <= 1) {
    return null;
  }

  const makeHref = (nextPage: number) => {
    const search = new URLSearchParams();

    Object.entries(props.params).forEach(([key, value]) => {
      if (value && key !== 'page') {
        search.set(key, String(value));
      }
    });

    search.set('page', String(nextPage));
    return `/skins?${search.toString()}`;
  };

  const prevDisabled = props.page <= 1;
  const nextDisabled = props.page >= props.totalPages;

  return (
    <div className="flex items-center justify-center gap-3">
      {prevDisabled
        ? (
            <span className="rounded-xl border border-gray-200 px-4 py-2 opacity-50">
              {props.labels.prev}
            </span>
          )
        : (
            <Link
              href={makeHref(props.page - 1)}
              className="rounded-xl border border-gray-200 px-4 py-2 hover:border-gray-300"
            >
              {props.labels.prev}
            </Link>
          )}
      <span>{props.labels.page_of}</span>
      {nextDisabled
        ? (
            <span className="rounded-xl border border-gray-200 px-4 py-2 opacity-50">
              {props.labels.next}
            </span>
          )
        : (
            <Link
              href={makeHref(props.page + 1)}
              className="rounded-xl border border-gray-200 px-4 py-2 hover:border-gray-300"
            >
              {props.labels.next}
            </Link>
          )}
    </div>
  );
};

export async function generateMetadata(props: SkinsPageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: 'SkinsPage' });
  return {
    title: t('meta_title'),
    description: t('meta_description'),
  };
}

export default async function SkinsPage(props: SkinsPageProps) {
  const { locale } = await props.params;
  const searchParams = await props.searchParams;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'SkinsPage' });

  const [{ items, total, page, pageSize }, facets] = await Promise.all([
    listSkins(searchParams),
    getSkinsFacets(searchParams),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const chips: SkinsFilterChip[] = [];
  if (searchParams.q) {
    chips.push({ label: searchParams.q, patch: { q: undefined } });
  }
  if (searchParams.weapon) {
    chips.push({ label: searchParams.weapon, patch: { weapon: undefined } });
  }
  if (searchParams.rarity) {
    chips.push({ label: searchParams.rarity, patch: { rarity: undefined } });
  }
  if (searchParams.collection) {
    chips.push({ label: searchParams.collection, patch: { collection: undefined } });
  }
  if (searchParams.exterior) {
    chips.push({ label: searchParams.exterior, patch: { exterior: undefined } });
  }
  if (searchParams.stattrak === '1') {
    chips.push({ label: t('filter_stattrak'), patch: { stattrak: undefined } });
  }
  if (searchParams.souvenir === '1') {
    chips.push({ label: t('filter_souvenir'), patch: { souvenir: undefined } });
  }
  if (searchParams.minPrice) {
    chips.push({
      label: t('chip_min_price', { value: searchParams.minPrice }),
      patch: { minPrice: undefined },
    });
  }
  if (searchParams.maxPrice) {
    chips.push({
      label: t('chip_max_price', { value: searchParams.maxPrice }),
      patch: { maxPrice: undefined },
    });
  }

  const sidebarLabels = {
    nav_aria: t('sidebar_nav_aria'),
    heading_weapon: t('facet_weapon'),
    heading_rarity: t('facet_rarity'),
    heading_collection: t('facet_collection'),
    more_values: t('facet_more_hint'),
  };

  const badgeLabels = {
    rising: t('badge_rising'),
    falling: t('badge_falling'),
    high_spread: t('badge_high_spread'),
    hot: t('badge_hot'),
  };

  const metricLabels = {
    best_variant: t('metric_best_variant'),
    change_7d: t('metric_change_7d'),
    spread: t('metric_spread'),
    volume_24h: t('metric_volume_24h'),
  };

  return (
    <main className="space-y-6">
      <SectionHeader title={t('title')} />
      <p className="text-gray-600">{t('intro')}</p>
      <p className="text-sm text-gray-500">{t('results_count', { count: total.toLocaleString() })}</p>

      <div className="lg:grid lg:grid-cols-[minmax(0,260px)_1fr] lg:items-start lg:gap-8">
        <aside className="mb-6 lg:mb-0">
          <SkinsSidebarFilters params={searchParams} facets={facets} labels={sidebarLabels} />
        </aside>

        <div className="min-w-0 space-y-4">
          <SkinsActiveFilters params={searchParams} chips={chips} clearLabel={t('clear_all')} />

          <form className="grid gap-3 rounded-2xl border border-gray-200 bg-white p-4 md:grid-cols-2 xl:grid-cols-4">
            <input
              type="text"
              name="q"
              defaultValue={searchParams.q}
              placeholder={t('placeholder_q')}
              className="h-10 rounded-xl border border-gray-200 px-3 text-sm"
            />

            <select
              name="exterior"
              defaultValue={searchParams.exterior ?? ''}
              className="h-10 rounded-xl border border-gray-200 px-3 text-sm"
            >
              <option value="">{t('exterior_all')}</option>
              <option value="FN">FN</option>
              <option value="MW">MW</option>
              <option value="FT">FT</option>
              <option value="WW">WW</option>
              <option value="BS">BS</option>
            </select>

            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input type="checkbox" name="stattrak" value="1" defaultChecked={searchParams.stattrak === '1'} />
              {t('filter_stattrak')}
            </label>

            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input type="checkbox" name="souvenir" value="1" defaultChecked={searchParams.souvenir === '1'} />
              {t('filter_souvenir')}
            </label>

            <input
              type="text"
              name="collection"
              defaultValue={searchParams.collection}
              placeholder={t('placeholder_collection')}
              className="h-10 rounded-xl border border-gray-200 px-3 text-sm md:col-span-2"
            />

            <input
              type="text"
              name="minPrice"
              defaultValue={searchParams.minPrice}
              placeholder={t('placeholder_min_price')}
              className="h-10 rounded-xl border border-gray-200 px-3 text-sm"
              inputMode="decimal"
            />

            <input
              type="text"
              name="maxPrice"
              defaultValue={searchParams.maxPrice}
              placeholder={t('placeholder_max_price')}
              className="h-10 rounded-xl border border-gray-200 px-3 text-sm"
              inputMode="decimal"
            />

            <select
              name="sort"
              defaultValue={searchParams.sort ?? 'updated'}
              className="h-10 rounded-xl border border-gray-200 px-3 text-sm md:col-span-2"
            >
              <option value="updated">{t('sort_updated')}</option>
              <option value="price_asc">{t('sort_price_asc')}</option>
              <option value="price_desc">{t('sort_price_desc')}</option>
              <option value="volume_desc">{t('sort_volume_desc')}</option>
              <option value="gain_7d_desc">{t('sort_gain_7d')}</option>
              <option value="loss_7d_asc">{t('sort_loss_7d')}</option>
              <option value="spread_desc">{t('sort_spread_desc')}</option>
              <option value="hot_desc">{t('sort_hot_desc')}</option>
            </select>

            <div className="md:col-span-2 xl:col-span-4">
              <button
                type="submit"
                className="h-10 rounded-xl border border-gray-900 px-4 text-sm font-medium text-gray-900"
              >
                {t('apply_filters')}
              </button>
            </div>
          </form>

          {items.length === 0
            ? (
                <p className="mt-4 text-sm text-gray-500">{t('empty_state')}</p>
              )
            : (
                <div className="mt-4 grid gap-4 sm:grid-cols-2 md:grid-cols-2 xl:grid-cols-3">
                  {items.map(item => (
                    <SkinCard
                      key={item.id}
                      slug={item.slug}
                      name={item.name}
                      imageUrl={item.imageUrl}
                      rarity={item.rarity}
                      priceHint={item.priceHint ?? undefined}
                      noImageLabel={t('no_image')}
                      badges={item.badges}
                      badgeLabels={badgeLabels}
                      metricLabels={metricLabels}
                      bestVariantName={item.bestVariantName}
                      change7dLabel={formatSignedPercent(item.change7dMax)}
                      spreadLabel={formatUnsignedPercent(item.spreadMax)}
                      volume24hLabel={
                        item.sumVolume24h != null && item.sumVolume24h > 0
                          ? item.sumVolume24h.toLocaleString()
                          : null
                      }
                    />
                  ))}
                </div>
              )}

          {totalPages > 1 && (
            <nav className="mt-4 flex items-center justify-center gap-3 text-sm text-gray-600">
              <SkinsPagination
                page={page}
                totalPages={totalPages}
                params={searchParams}
                labels={{
                  prev: t('pagination_prev'),
                  next: t('pagination_next'),
                  page_of: t('pagination_page_of', { page, total: totalPages }),
                }}
              />
            </nav>
          )}
        </div>
      </div>
    </main>
  );
}
