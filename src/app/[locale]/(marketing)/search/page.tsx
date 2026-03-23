import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { SearchAutocomplete } from '@/components/search/SearchAutocomplete';
import { SearchGroupedResults } from '@/components/search/SearchGroupedResults';
import { searchGrouped } from '@/features/search/search-queries';

type SearchPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string }>;
};

export async function generateMetadata(props: SearchPageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: 'SearchPage' });
  return {
    title: t('meta_title'),
    description: t('meta_description'),
  };
}

export default async function SearchPage(props: SearchPageProps) {
  const { locale } = await props.params;
  const { q } = await props.searchParams;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'SearchPage' });

  const view = q && q.length >= 2 ? await searchGrouped(q) : { topResult: null, groups: [] };

  const groupedLabels = {
    best_match: t('best_match'),
    group_skin: t('group_skin'),
    group_market: t('group_market'),
    group_collection: t('group_collection'),
    group_article: t('group_article'),
    no_results: t('no_results'),
    hint_skins: t('hint_skins'),
    hint_markets: t('hint_markets'),
    hint_blog: t('hint_blog'),
    query_short: t('query_short'),
  };

  const autocompleteLabels = {
    placeholder: t('placeholder'),
    submit: t('submit_search'),
    aria_label: t('aria_search'),
    loading: t('autocomplete_loading'),
    group_skin: t('group_skin'),
    group_market: t('group_market'),
    group_collection: t('group_collection'),
    group_article: t('group_article'),
    top: t('best_match'),
  };

  return (
    <main className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
      <p className="mt-2 text-gray-600">{t('intro')}</p>
      <div className="mt-6 max-w-xl">
        <SearchAutocomplete
          defaultValue={q ?? ''}
          labels={{
            ...autocompleteLabels,
          }}
        />
      </div>
      <p className="mt-4 text-sm text-gray-500">{t('filters_note')}</p>

      <SearchGroupedResults view={view} query={q ?? ''} labels={groupedLabels} />
    </main>
  );
}
