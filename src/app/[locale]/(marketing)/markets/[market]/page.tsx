import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

type MarketDetailPageProps = {
  params: Promise<{ locale: string; market: string }>;
};

export async function generateMetadata(props: MarketDetailPageProps): Promise<Metadata> {
  const { locale, market } = await props.params;
  const t = await getTranslations({ locale, namespace: 'MarketDetailPage' });
  return {
    title: t('meta_title', { market }),
    description: t('meta_description', { market }),
  };
}

export default async function MarketDetailPage(props: MarketDetailPageProps) {
  const { locale, market } = await props.params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'MarketDetailPage' });

  return (
    <>
      <h1 className="text-2xl font-bold text-gray-900">{t('title', { market })}</h1>
      <p className="mt-2 text-gray-600">{t('intro')}</p>
      <p className="mt-4 text-sm text-gray-500">{t('empty_state')}</p>
    </>
  );
}
