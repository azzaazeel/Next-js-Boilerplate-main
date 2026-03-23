import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import {
  HomeHotSkins,
  HomeTrendingSkins,
  SearchBar,
  SectionHeader,
  TrendBadge,
} from '@/components/tradecs2';
import { getHomeData } from '@/features/home/queries';

type IndexPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata(props: IndexPageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: 'Index' });
  return {
    title: t('meta_title'),
    description: t('meta_description'),
  };
}

export default async function IndexPage(props: IndexPageProps) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'Index' });

  const home = await getHomeData();

  return (
    <>
      {/* 1. Hero + search bar */}
      <section className="rounded-xl border border-gray-200 bg-gray-50/80 py-8">
        <h1 className="text-center text-2xl font-bold text-gray-900 md:text-3xl">
          {t('hero_title')}
        </h1>
        <p className="mt-2 text-center text-gray-600">{t('hero_subtitle')}</p>
        <div className="mx-auto mt-6 max-w-xl px-4">
          <SearchBar placeholder={t('search_placeholder')} />
        </div>
      </section>

      {/* 2. Trending skins */}
      <section className="mt-10">
        <SectionHeader
          title={t('trending_skins')}
          href="/skins"
          linkLabel={t('view_all')}
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <HomeTrendingSkins
            items={home.trendingSkins}
            emptyMessage={t('no_trending')}
          />
        </div>
      </section>

      {/* 2b. Hot skins (trends) */}
      <section className="mt-10">
        <SectionHeader
          title={t('hot_skins')}
          href="/skins"
          linkLabel={t('view_all')}
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <HomeHotSkins
            items={home.hotSkins}
            changeLabel={t('hot_change_7d')}
            hotScoreLabel={t('hot_score')}
            emptyMessage={t('hot_skins_empty')}
          />
        </div>
      </section>

      {/* 3. Top gainers / losers */}
      <section className="mt-10">
        <SectionHeader title={t('top_movers')} />
        <div className="flex flex-wrap gap-4">
          {home.topMovers.slice(0, 4).map(mover => (
            <TrendBadge
              key={mover.variantId}
              direction={mover.direction}
              value={`${mover.change7d >= 0 ? '+' : ''}${mover.change7d.toFixed(1)}%`}
            />
          ))}
          {home.topMovers.length === 0 && (
            <span className="text-sm text-gray-500">{t('no_movers_data')}</span>
          )}
        </div>
      </section>

      {/* 4. Popular collections */}
      <section className="mt-10">
        <SectionHeader
          title={t('popular_collections')}
          href="/skins"
          linkLabel={t('view_all')}
        />
        <p className="text-sm text-gray-500">
          {home.featuredCollections.length === 0 ? t('no_collections') : t('no_collections')}
        </p>
      </section>

      {/* 5. Top markets */}
      <section className="mt-10">
        <SectionHeader
          title={t('top_markets')}
          href="/markets"
          linkLabel={t('view_all')}
        />
        <p className="text-sm text-gray-500">
          {home.topMarkets.length === 0 ? t('no_markets') : t('no_markets')}
        </p>
      </section>

      {/* 6. Latest blog */}
      <section className="mt-10">
        <SectionHeader
          title={t('latest_blog')}
          href="/blog"
          linkLabel={t('view_all')}
        />
        <p className="text-sm text-gray-500">
          {home.latestArticles.length === 0 ? t('no_blog') : t('no_blog')}
        </p>
      </section>
    </>
  );
}
