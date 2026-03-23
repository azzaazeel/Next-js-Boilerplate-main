import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { auth } from '@clerk/nextjs/server';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { CreateAlertForm } from '@/components/account/CreateAlertForm';
import { WatchlistButton } from '@/components/account/WatchlistButton';
import { AddToPortfolioForm } from '@/components/portfolio/AddToPortfolioForm';
import { RelatedArticlesBlock } from '@/components/related/RelatedArticlesBlock';
import {
  SkinBestMarketCard,
  SkinCompareTable,
  SkinHeader,
  SkinHistoryRangeTabs,
  SkinPriceHistoryChart,
  SkinPriceTabs,
  SkinRelatedVariants,
  SkinSeoContent,
} from '@/components/tradecs2';
import { getWatchlistMembership } from '@/features/account/watchlist-queries';
import { getVariantHistory } from '@/features/pricing/history-queries';
import { mapSkinCompareData } from '@/features/skins/detail-mapper';
import { mapSkinPageData } from '@/features/skins/mapper';
import { getSkinPageData } from '@/features/skins/queries';
import { routing } from '@/libs/I18nRouting';

type SkinDetailPageProps = {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{
    days?: string;
    marketId?: string;
    variantId?: string;
  }>;
};

const parseHistoryRange = (
  raw: string | undefined,
): 7 | 30 | 90 | 3650 => {
  if (raw === '7') {
    return 7;
  }
  if (raw === '90') {
    return 90;
  }
  if (raw === 'all' || raw === '3650') {
    return 3650;
  }
  return 30;
};

export async function generateMetadata(props: SkinDetailPageProps): Promise<Metadata> {
  const { locale, slug } = await props.params;
  const t = await getTranslations({ locale, namespace: 'SkinDetailPage' });
  const raw = await getSkinPageData(slug);
  const data = mapSkinPageData(raw);

  if (!data || !data.skin) {
    return {
      title: t('meta_title', { slug }),
      description: t('meta_description', { slug }),
    };
  }

  return {
    title: t('meta_title', { slug: data.skin.slug }),
    description: t('meta_description', { slug: data.skin.slug }),
  };
}

export default async function SkinDetailPage(props: SkinDetailPageProps) {
  const { locale, slug } = await props.params;
  const searchParams = await props.searchParams;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'SkinDetailPage' });

  const historyDays = parseHistoryRange(searchParams.days);
  const chartMarketRaw = searchParams.marketId;
  const hasChartMarketId
    = chartMarketRaw != null
      && chartMarketRaw !== ''
      && /^\d+$/.test(chartMarketRaw);
  const chartMarketId = hasChartMarketId ? Number(chartMarketRaw) : undefined;
  const historyMarket: number | 'average'
    = chartMarketId != null && Number.isFinite(chartMarketId)
      ? chartMarketId
      : 'average';

  const variantIdRaw = searchParams.variantId;
  const variantIdParsed
    = variantIdRaw != null && /^\d+$/.test(variantIdRaw)
      ? Number(variantIdRaw)
      : null;

  const raw = await getSkinPageData(slug);
  const data = mapSkinPageData(raw);
  const compareData = await mapSkinCompareData(slug);

  if (!data || !data.skin) {
    notFound();
  }

  const skin = data.skin;

  let historyVariant = data.priceGroups[0]?.variant;
  if (variantIdParsed != null) {
    const hit = data.priceGroups.find(g => g.variant.id === variantIdParsed)?.variant;
    if (hit != null) {
      historyVariant = hit;
    }
  } else {
    const ftVariant = data.priceGroups.find(g => g.variant.exterior === 'FT')?.variant;
    historyVariant = ftVariant ?? data.priceGroups[0]?.variant;
  }

  const historyPointsRaw
    = historyVariant != null
      ? await getVariantHistory(historyVariant.id, {
          days: historyDays,
          marketId: historyMarket,
        })
      : [];

  const historyPoints = historyPointsRaw.map((row) => {
    const avgPrice
      = typeof row.avgPrice === 'string' ? row.avgPrice : String(row.avgPrice);
    return { day: row.day, avgPrice };
  });

  const primaryCompare = compareData?.groups[0];
  const bestRow = primaryCompare?.rows[0];
  const spreadStr
    = primaryCompare?.aggregate?.spreadPercent != null
      ? String(primaryCompare.aggregate.spreadPercent)
      : null;

  const variantNav = data.priceGroups.map(g => ({
    id: g.variant.id,
    displayName: g.variant.displayName,
  }));

  const { userId } = await auth();
  const variantSlugs = data.priceGroups.map(g => g.variant.variantSlug);
  let membership = { skinWatched: false, variantWatched: new Map<string, boolean>() };
  if (userId != null) {
    membership = await getWatchlistMembership(userId, skin.slug, variantSlugs);
  }

  const signInHref
    = locale === routing.defaultLocale
      ? '/sign-in'
      : `/${locale}/sign-in`;

  const watchlistLabels = {
    add: t('watchlist_add'),
    watching: t('watchlist_watching'),
    sign_in_hint: t('watchlist_sign_in'),
  };

  const alertFormLabels = {
    title: t('alert_form_title'),
    rule_price_below: t('alert_rule_price_below'),
    rule_spread_above: t('alert_rule_spread_above'),
    rule_change7d_above: t('alert_rule_change7d_above'),
    threshold_placeholder: t('alert_threshold_placeholder'),
    save: t('alert_save'),
    saving: t('alert_saving'),
    sign_in_hint: t('watchlist_sign_in'),
  };

  const portfolioFormLabels = {
    title: t('portfolio_form_title'),
    quantity: t('portfolio_form_quantity'),
    buy_price_optional: t('portfolio_form_buy_optional'),
    buy_price_placeholder: t('portfolio_form_buy_placeholder'),
    submit: t('portfolio_form_submit'),
    saving: t('portfolio_form_saving'),
    sign_in_hint: t('watchlist_sign_in'),
  };

  const variantExtras: Record<number, ReactNode> = {};
  for (const g of data.priceGroups) {
    const slug = g.variant.variantSlug;
    const variantOnWatchlist = membership.variantWatched.get(slug) ?? false;
    variantExtras[g.variant.id] = (
      <div className="space-y-3">
        <p className="text-sm font-medium text-gray-800">{t('variant_account_section')}</p>
        <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-start">
          <WatchlistButton
            entityType="variant"
            entitySlug={slug}
            initialActive={variantOnWatchlist}
            signInHref={signInHref}
            labels={watchlistLabels}
          />
          <div className="flex min-w-[min(100%,280px)] flex-1 flex-col gap-3 md:flex-row md:items-start">
            <div className="min-w-[min(100%,260px)] flex-1">
              <CreateAlertForm entitySlug={slug} signInHref={signInHref} labels={alertFormLabels} />
            </div>
            <div className="min-w-[min(100%,260px)] flex-1">
              <AddToPortfolioForm
                key={slug}
                initialVariantSlug={slug}
                signInHref={signInHref}
                labels={portfolioFormLabels}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  let bestMarketSection: ReactNode = null;
  if (bestRow?.marketName) {
    bestMarketSection = (
      <SkinBestMarketCard
        kicker={t('best_market_kicker')}
        marketName={bestRow.marketName}
        price={bestRow.price}
        currency={bestRow.currency}
        spreadPercent={spreadStr}
        spreadLabel={t('best_market_spread')}
      />
    );
  }

  let historySection: ReactNode = (
    <p className="text-sm text-gray-500">{t('no_history')}</p>
  );
  if (historyVariant != null) {
    if (historyPoints.length > 0) {
      historySection = (
        <SkinPriceHistoryChart
          data={historyPoints}
          title={t('history_chart_title', {
            variant: historyVariant.displayName,
          })}
          currency="USD"
        />
      );
    } else {
      historySection = (
        <p className="text-sm text-gray-500">{t('no_history')}</p>
      );
    }
  }

  let compareSection: ReactNode = null;
  if (compareData) {
    compareSection = (
      <SkinCompareTable
        groups={compareData.groups.map(group => ({
          variant: {
            id: group.variant.id,
            displayName: group.variant.displayName,
          },
          aggregate: group.aggregate
            ? {
                lowestPrice: group.aggregate.lowestPrice
                  ? group.aggregate.lowestPrice.toString()
                  : null,
                highestPrice: group.aggregate.highestPrice
                  ? group.aggregate.highestPrice.toString()
                  : null,
                avgPrice: group.aggregate.avgPrice
                  ? group.aggregate.avgPrice.toString()
                  : null,
                spreadPercent: group.aggregate.spreadPercent
                  ? group.aggregate.spreadPercent.toString()
                  : null,
              }
            : null,
          rows: group.rows,
        }))}
      />
    );
  }

  return (
    <main className="space-y-8">
      <SkinHeader
        skin={{
          fullName: skin.name,
          weapon: skin.weapon,
          rarity: skin.rarity,
          collection: skin.collection,
          collectionSlug: skin.collectionSlug,
          imageUrl: skin.imageUrl,
        }}
      />

      <p className="text-gray-600">{t('intro')}</p>

      <div className="flex flex-wrap items-center gap-3">
        <p className="text-sm font-medium text-gray-800">{t('skin_watchlist_label')}</p>
        <WatchlistButton
          entityType="skin"
          entitySlug={skin.slug}
          initialActive={membership.skinWatched}
          signInHref={signInHref}
          labels={watchlistLabels}
        />
      </div>

      {bestMarketSection}

      <SkinRelatedVariants
        title={t('related_variants_title')}
        variants={variantNav}
      />

      <SkinPriceTabs
        groups={data.priceGroups}
        labels={{
          sectionTitle: t('price_table_title'),
          lowestLabel: t('lowest_label'),
          marketColumn: t('table_market'),
          priceColumn: t('table_price'),
          volumeColumn: t('table_volume'),
          noPrices:
            data.priceGroups.length === 0
              ? t('empty_state')
              : t('no_prices'),
        }}
        variantExtras={variantExtras}
      />

      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-xl font-semibold text-gray-900">
            {t('history_section_title')}
          </h2>
          <SkinHistoryRangeTabs
            slug={slug}
            current={historyDays}
            marketId={chartMarketId}
            variantId={historyVariant?.id}
            labels={{
              d7: t('history_range_7d'),
              d30: t('history_range_30d'),
              d90: t('history_range_90d'),
              dall: t('history_range_all'),
            }}
          />
        </div>
        {historySection}
      </section>

      <SkinSeoContent
        seo={data.seo && {
          title: data.seo.title,
          intro: data.seo.intro,
          mdxBody: data.seo.mdxBody,
        }}
      />

      {compareSection}

      <RelatedArticlesBlock entityType="skin" slug={skin.slug} />
    </main>
  );
}
