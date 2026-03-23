import type { Metadata } from 'next';
import { auth } from '@clerk/nextjs/server';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { WatchlistButton } from '@/components/account/WatchlistButton';
import { listWatchlistForUser } from '@/features/account/watchlist-queries';
import { Link } from '@/libs/I18nNavigation';
import { routing } from '@/libs/I18nRouting';

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: 'AccountWatchlistPage' });
  return {
    title: t('meta_title'),
    description: t('meta_description'),
  };
}

export default async function AccountWatchlistPage(props: PageProps) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'AccountWatchlistPage' });
  const tBtn = await getTranslations({ locale, namespace: 'SkinDetailPage' });

  const { userId } = await auth();
  if (!userId) {
    redirect(locale === routing.defaultLocale ? '/sign-in' : `/${locale}/sign-in`);
  }

  const rows = await listWatchlistForUser(userId);
  const signInHref = locale === routing.defaultLocale ? '/sign-in' : `/${locale}/sign-in`;

  return (
    <main className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
      <p className="text-gray-600">{t('intro')}</p>

      {rows.length === 0
        ? (
            <p className="text-sm text-gray-500">{t('empty')}</p>
          )
        : (
            <ul className="space-y-4">
              {rows.map(row => (
                <li
                  key={row.id}
                  className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="font-medium text-gray-900">{row.title}</div>
                    <div className="mt-1 text-xs text-gray-500">
                      {row.entityType}
                      {' · '}
                      {row.entitySlug}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-3 text-sm text-gray-600">
                      {row.lowestPrice != null && (
                        <span>
                          {t('col_lowest')}
                          {': '}
                          {row.lowestPrice}
                        </span>
                      )}
                      {row.spreadPercent != null && (
                        <span>
                          {t('col_spread')}
                          {': '}
                          {row.spreadPercent}
                          %
                        </span>
                      )}
                      {row.change7d != null && (
                        <span>
                          {t('col_change7d')}
                          {': '}
                          {row.change7d}
                          %
                        </span>
                      )}
                    </div>
                    <Link href={row.href} className="mt-2 inline-block text-sm font-medium text-gray-900 underline-offset-2 hover:underline">
                      {t('open_detail')}
                    </Link>
                  </div>
                  <WatchlistButton
                    entityType={row.entityType}
                    entitySlug={row.entitySlug}
                    initialActive
                    signInHref={signInHref}
                    labels={{
                      add: tBtn('watchlist_add'),
                      watching: tBtn('watchlist_watching'),
                      sign_in_hint: tBtn('watchlist_sign_in'),
                    }}
                  />
                </li>
              ))}
            </ul>
          )}
    </main>
  );
}
