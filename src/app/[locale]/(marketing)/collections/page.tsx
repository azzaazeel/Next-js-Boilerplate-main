import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { listCollections } from '@/features/collections/list-queries';

type CollectionsPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata(
  props: CollectionsPageProps,
): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: 'CollectionsPage' });
  return {
    title: t('meta_title'),
    description: t('meta_description'),
  };
}

export default async function CollectionsPage(props: CollectionsPageProps) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'CollectionsPage' });

  const items = await listCollections();

  return (
    <main className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
      <p className="text-gray-600">{t('intro')}</p>

      {items.length === 0
        ? (
            <p className="mt-4 text-sm text-gray-500">{t('empty_state')}</p>
          )
        : (
            <section className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {items.map(item => (
                <a
                  key={item.slug}
                  href={`/collections/${item.slug}`}
                  className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-gray-300 hover:shadow-sm"
                >
                  <h2 className="text-lg font-semibold text-gray-900">{item.name}</h2>
                  {item.shortDescription && (
                    <p className="mt-2 text-sm text-gray-600">
                      {item.shortDescription}
                    </p>
                  )}
                  <p className="mt-3 text-xs text-gray-500">
                    {item.itemCount ?? 0}
                    {' '}
                    skins
                  </p>
                </a>
              ))}
            </section>
          )}
    </main>
  );
}
