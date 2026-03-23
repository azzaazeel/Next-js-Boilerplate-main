import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { SectionHeader, SkinCard } from '@/components/tradecs2';
import { getCollectionDetail } from '@/features/collections/detail-queries';

type CollectionDetailPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateMetadata(
  props: CollectionDetailPageProps,
): Promise<Metadata> {
  const { locale, slug } = await props.params;
  const t = await getTranslations({ locale, namespace: 'CollectionDetailPage' });
  const data = await getCollectionDetail(slug);

  if (!data) {
    return {
      title: t('meta_title'),
      description: t('meta_description'),
    };
  }

  return {
    title: `${data.collection.name} | TradeCS2`,
    description:
      data.collection.shortDescription
      ?? t('meta_description'),
  };
}

export default async function CollectionDetailPage(
  props: CollectionDetailPageProps,
) {
  const { locale, slug } = await props.params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'CollectionDetailPage' });

  const data = await getCollectionDetail(slug);

  if (!data) {
    notFound();
  }

  return (
    <main className="space-y-6">
      <SectionHeader title={data.collection.name} />
      <p className="text-gray-600">{t('intro')}</p>
      {data.collection.description && (
        <p className="text-gray-600">{data.collection.description}</p>
      )}

      {data.skins.length === 0
        ? (
            <p className="mt-4 text-sm text-gray-500">{t('empty_state')}</p>
          )
        : (
            <section className="mt-4 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {data.skins.map(skin => (
                <SkinCard
                  key={skin.slug}
                  slug={skin.slug}
                  name={skin.fullName}
                  imageUrl={skin.image}
                  rarity={skin.rarity}
                  noImageLabel={t('no_image')}
                />
              ))}
            </section>
          )}
    </main>
  );
}
