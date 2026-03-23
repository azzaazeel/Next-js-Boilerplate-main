import type { ReactNode } from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/libs/I18nNavigation';

export default async function AccountSectionLayout(props: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'AccountLayout' });

  const linkClass = 'text-sm font-medium text-gray-600 hover:text-gray-900';

  return (
    <div className="space-y-8">
      <nav className="flex flex-wrap gap-4 border-b border-gray-200 pb-4" aria-label={t('nav_aria')}>
        <Link href="/account/watchlist" className={linkClass}>
          {t('nav_watchlist')}
        </Link>
        <Link href="/account/alerts" className={linkClass}>
          {t('nav_alerts')}
        </Link>
        <Link href="/account/notifications" className={linkClass}>
          {t('nav_notifications')}
        </Link>
        <Link href="/account/saved-views" className={linkClass}>
          {t('nav_saved_views')}
        </Link>
        <Link href="/account/portfolio" className={linkClass}>
          {t('nav_portfolio')}
        </Link>
      </nav>
      {props.children}
    </div>
  );
}
