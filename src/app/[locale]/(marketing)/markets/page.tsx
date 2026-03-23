import type { Metadata } from 'next';
import type { MarketsSearchParams } from '@/features/markets/types';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { MarketsCompareTable } from '@/components/markets/MarketsCompareTable';
import { SectionHeader } from '@/components/tradecs2';
import { buildMarketsHref } from '@/features/markets/markets-href';
import { listMarkets } from '@/features/markets/queries';
import { Link } from '@/libs/I18nNavigation';

type MarketsPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<MarketsSearchParams>;
};

type MarketsPaginationProps = {
  page: number;
  totalPages: number;
  params: MarketsSearchParams;
  labels: { prev: string; next: string; page_of: string };
};

const MarketsPagination = (props: MarketsPaginationProps) => {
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
    return `/markets?${search.toString()}`;
  };

  const prevDisabled = props.page <= 1;
  const nextDisabled = props.page >= props.totalPages;

  return (
    <nav className="mt-4 flex items-center justify-center gap-3 text-sm text-gray-600">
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
    </nav>
  );
};

export async function generateMetadata(props: MarketsPageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: 'MarketsPage' });
  return {
    title: t('meta_title'),
    description: t('meta_description'),
  };
}

export default async function MarketsPage(props: MarketsPageProps) {
  const { locale } = await props.params;
  const searchParams = await props.searchParams;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'MarketsPage' });

  const { items, total, page, pageSize: marketsPageSize } = await listMarkets(searchParams);
  const totalPages = Math.max(1, Math.ceil(total / marketsPageSize));
  const isCompare = searchParams.view === 'compare';

  const resolveType = (marketType: string) => {
    if (marketType === 'p2p' || marketType === 'bot' || marketType === 'hybrid') {
      return t(`market_type_${marketType}` as 'market_type_p2p');
    }
    return marketType;
  };

  const viewGridHref = buildMarketsHref(searchParams, { view: undefined });
  const viewCompareHref = buildMarketsHref(searchParams, { view: 'compare' });

  return (
    <main className="space-y-6">
      <SectionHeader title={t('title')} />
      <p className="text-gray-600">{t('intro')}</p>
      <p className="text-sm text-gray-500">{t('results_count', { count: total.toLocaleString() })}</p>

      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={viewGridHref}
          className={`rounded-full border px-4 py-1.5 text-sm font-medium ${
            !isCompare ? 'border-gray-900 text-gray-900' : 'border-gray-200 text-gray-600 hover:border-gray-300'
          }`}
        >
          {t('view_grid')}
        </Link>
        <Link
          href={viewCompareHref}
          className={`rounded-full border px-4 py-1.5 text-sm font-medium ${
            isCompare ? 'border-gray-900 text-gray-900' : 'border-gray-200 text-gray-600 hover:border-gray-300'
          }`}
        >
          {t('view_compare')}
        </Link>
      </div>

      <form className="grid gap-3 rounded-2xl border border-gray-200 bg-white p-4 md:grid-cols-2 xl:grid-cols-6">
        <input
          type="text"
          name="q"
          defaultValue={searchParams.q}
          placeholder={t('placeholder_q')}
          className="h-10 rounded-xl border border-gray-200 px-3 text-sm xl:col-span-2"
        />

        <select
          name="type"
          defaultValue={searchParams.type ?? ''}
          className="h-10 rounded-xl border border-gray-200 px-3 text-sm"
        >
          <option value="">{t('type_all')}</option>
          <option value="p2p">{t('market_type_p2p')}</option>
          <option value="bot">{t('market_type_bot')}</option>
          <option value="hybrid">{t('market_type_hybrid')}</option>
        </select>

        <select
          name="sort"
          defaultValue={searchParams.sort ?? 'trust_desc'}
          className="h-10 rounded-xl border border-gray-200 px-3 text-sm xl:col-span-2"
        >
          <option value="trust_desc">{t('sort_trust_desc')}</option>
          <option value="safety_desc">{t('sort_safety_desc')}</option>
          <option value="fee_asc">{t('sort_fee_asc')}</option>
          <option value="inventory_desc">{t('sort_inventory_desc')}</option>
          <option value="updated">{t('sort_updated')}</option>
        </select>

        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input type="checkbox" name="crypto" value="1" defaultChecked={searchParams.crypto === '1'} />
          {t('filter_crypto')}
        </label>

        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            name="instantSell"
            value="1"
            defaultChecked={searchParams.instantSell === '1'}
          />
          {t('filter_instant_sell')}
        </label>

        {isCompare && <input type="hidden" name="view" value="compare" />}

        <div className="md:col-span-2 xl:col-span-6">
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
        : isCompare
          ? (
              <MarketsCompareTable
                items={items}
                resolveType={resolveType}
                labels={{
                  market: t('compare_market'),
                  fee: t('compare_fee'),
                  trust: t('compare_trust'),
                  safety: t('compare_safety'),
                  crypto: t('compare_crypto'),
                  instant: t('compare_instant'),
                  type: t('compare_type'),
                  inventory: t('compare_inventory'),
                  yes: t('compare_yes'),
                  no: t('compare_no'),
                }}
              />
            )
          : (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {items.map(item => (
                  <Link
                    key={item.id}
                    href={`/markets/${item.slug}`}
                    className="rounded-2xl border border-gray-200 bg-white p-4 transition hover:border-gray-300 hover:shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-base font-semibold text-gray-900">{item.name}</h3>
                        <p className="mt-1 text-xs text-gray-500">
                          {item.isActive ? t('status_active') : t('status_inactive')}
                        </p>
                      </div>
                      {item.logoUrl && (
                        <img
                          src={item.logoUrl}
                          alt=""
                          className="h-10 w-10 rounded-md border border-gray-200 object-contain"
                        />
                      )}
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-gray-600">
                      <div className="rounded-xl border border-gray-100 p-3">
                        <div className="text-gray-500">{t('card_fee')}</div>
                        <div className="mt-1 font-medium">
                          {item.feePercent ? `${item.feePercent}%` : '—'}
                        </div>
                      </div>
                      <div className="rounded-xl border border-gray-100 p-3">
                        <div className="text-gray-500">{t('card_type')}</div>
                        <div className="mt-1 font-medium">{resolveType(item.marketType)}</div>
                      </div>
                      <div className="rounded-xl border border-gray-100 p-3">
                        <div className="text-gray-500">{t('card_trust')}</div>
                        <div className="mt-1 font-medium">{item.trustScore ?? '—'}</div>
                      </div>
                      <div className="rounded-xl border border-gray-100 p-3">
                        <div className="text-gray-500">{t('card_crypto')}</div>
                        <div className="mt-1 font-medium">
                          {item.supportsCrypto ? t('compare_yes') : t('compare_no')}
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}

      {totalPages > 1 && (
        <MarketsPagination
          page={page}
          totalPages={totalPages}
          params={searchParams}
          labels={{
            prev: t('pagination_prev'),
            next: t('pagination_next'),
            page_of: t('pagination_page_of', { page: String(page), total: String(totalPages) }),
          }}
        />
      )}
    </main>
  );
}
