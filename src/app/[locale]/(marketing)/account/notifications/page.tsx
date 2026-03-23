import type { Metadata } from 'next';
import { auth } from '@clerk/nextjs/server';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { NotificationMarkReadButton } from '@/components/account/NotificationMarkReadButton';
import { listNotificationsForUser } from '@/features/account/notification-queries';
import { routing } from '@/libs/I18nRouting';

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: 'AccountNotificationsPage' });
  return {
    title: t('meta_title'),
    description: t('meta_description'),
  };
}

export default async function AccountNotificationsPage(props: PageProps) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'AccountNotificationsPage' });

  const { userId } = await auth();
  if (!userId) {
    redirect(locale === routing.defaultLocale ? '/sign-in' : `/${locale}/sign-in`);
  }

  const notifications = await listNotificationsForUser(userId);
  const dateLocale = locale === 'fr' ? 'fr-FR' : 'en-US';

  return (
    <main className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
      <p className="text-gray-600">{t('intro')}</p>

      {notifications.length === 0
        ? (
            <p className="text-sm text-gray-500">{t('empty')}</p>
          )
        : (
            <ul className="space-y-4">
              {notifications.map(n => (
                <li
                  key={n.id}
                  className={`rounded-2xl border p-4 ${n.isRead ? 'border-gray-100 bg-gray-50' : 'border-gray-200 bg-white'}`}
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="font-medium text-gray-900">{n.title}</div>
                      {n.body
                        ? <p className="mt-1 text-sm text-gray-600">{n.body}</p>
                        : null}
                      <div className="mt-2 text-xs text-gray-500">
                        {n.createdAt.toLocaleString(dateLocale)}
                        {' · '}
                        {n.type}
                      </div>
                    </div>
                    {!n.isRead
                      ? (
                          <NotificationMarkReadButton
                            notificationId={n.id}
                            label={t('mark_read')}
                            busyLabel={t('mark_read_busy')}
                          />
                        )
                      : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
    </main>
  );
}
