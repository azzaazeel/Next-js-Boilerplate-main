import type { Metadata } from 'next';
import { auth } from '@clerk/nextjs/server';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { AddToPortfolioForm } from '@/components/portfolio/AddToPortfolioForm';
import { Link } from '@/libs/I18nNavigation';
import { routing } from '@/libs/I18nRouting';

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: 'AccountPortfolioAddPage' });
  return {
    title: t('meta_title'),
    description: t('meta_description'),
  };
}

export default async function AccountPortfolioAddPage(props: PageProps) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'AccountPortfolioAddPage' });

  const { userId } = await auth();
  if (!userId) {
    redirect(locale === routing.defaultLocale ? '/sign-in' : `/${locale}/sign-in`);
  }

  const signInHref
    = locale === routing.defaultLocale
      ? '/sign-in'
      : `/${locale}/sign-in`;

  return (
    <main className="space-y-6">
      <div>
        <Link
          href="/account/portfolio"
          className="text-sm font-medium text-gray-600 underline-offset-2 hover:text-gray-900 hover:underline"
        >
          {t('back')}
        </Link>
        <h1 className="mt-4 text-2xl font-bold text-gray-900">{t('title')}</h1>
        <p className="mt-2 text-gray-600">{t('intro')}</p>
      </div>

      <AddToPortfolioForm
        initialVariantSlug=""
        signInHref={signInHref}
        allowEditVariantSlug
        labels={{
          title: t('form_title'),
          variant_slug: t('form_variant_slug'),
          quantity: t('form_quantity'),
          buy_price_optional: t('form_buy_optional'),
          buy_price_placeholder: t('form_buy_placeholder'),
          submit: t('form_submit'),
          saving: t('form_saving'),
          sign_in_hint: t('form_sign_in'),
        }}
      />
    </main>
  );
}
