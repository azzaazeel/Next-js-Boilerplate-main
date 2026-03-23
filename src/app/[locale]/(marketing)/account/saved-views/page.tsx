import type { Metadata } from 'next';
import { auth } from '@clerk/nextjs/server';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { DeleteSavedViewButton } from '@/components/account/DeleteSavedViewButton';
import { SavedViewCreateForm } from '@/components/account/SavedViewCreateForm';
import { listSavedViewsForUser } from '@/features/account/saved-view-queries';
import { Link } from '@/libs/I18nNavigation';
import { routing } from '@/libs/I18nRouting';

type PageProps = { params: Promise<{ locale: string }> };

const hrefForSavedView = (pageType: string, queryString: string) => {
  let path = '/skins';
  if (pageType === 'markets') {
    path = '/markets';
  } else if (pageType === 'search') {
    path = '/search';
  }
  const qs = queryString.startsWith('?') ? queryString.slice(1) : queryString;
  return `${path}?${qs}`;
};

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: 'AccountSavedViewsPage' });
  return {
    title: t('meta_title'),
    description: t('meta_description'),
  };
}

export default async function AccountSavedViewsPage(props: PageProps) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'AccountSavedViewsPage' });

  const { userId } = await auth();
  if (!userId) {
    redirect(locale === routing.defaultLocale ? '/sign-in' : `/${locale}/sign-in`);
  }

  const views = await listSavedViewsForUser(userId);
  const dateLocale = locale === 'fr' ? 'fr-FR' : 'en-US';

  return (
    <main className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
        <p className="text-gray-600">{t('intro')}</p>
        <p className="text-sm text-gray-500">{t('query_hint')}</p>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-900">{t('create_section')}</h2>
        <SavedViewCreateForm
          labels={{
            name_label: t('form_name'),
            page_type_label: t('form_page_type'),
            query_label: t('form_query'),
            query_placeholder: t('form_query_placeholder'),
            submit: t('form_submit'),
            saving: t('form_saving'),
            option_skins: t('page_skins'),
            option_markets: t('page_markets'),
            option_search: t('page_search'),
          }}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-900">{t('list_section')}</h2>
        {views.length === 0
          ? (
              <p className="text-sm text-gray-500">{t('empty')}</p>
            )
          : (
              <ul className="space-y-4">
                {views.map(v => (
                  <li
                    key={v.id}
                    className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="font-medium text-gray-900">{v.name}</div>
                      <div className="mt-1 text-xs text-gray-500">
                        {v.pageType}
                        {' · '}
                        {v.createdAt.toLocaleString(dateLocale)}
                      </div>
                      <code className="mt-2 block text-xs text-gray-600">{v.queryString}</code>
                      <Link
                        href={hrefForSavedView(v.pageType, v.queryString)}
                        className="mt-2 inline-block text-sm font-medium text-gray-900 underline-offset-2 hover:underline"
                      >
                        {t('open_link')}
                      </Link>
                    </div>
                    <DeleteSavedViewButton
                      viewId={v.id}
                      label={t('delete')}
                      busyLabel={t('delete_busy')}
                    />
                  </li>
                ))}
              </ul>
            )}
      </section>
    </main>
  );
}
