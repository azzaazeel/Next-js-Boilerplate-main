import type { Metadata } from 'next';
import { auth } from '@clerk/nextjs/server';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { EmailPreferencesForm } from '@/components/account/EmailPreferencesForm';
import { ensureEmailPreferences } from '@/features/account/email-preferences-queries';
import { routing } from '@/libs/I18nRouting';

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: 'AccountEmailPreferencesPage' });
  return {
    title: t('meta_title'),
    description: t('meta_description'),
  };
}

export default async function AccountEmailPreferencesPage(props: PageProps) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'AccountEmailPreferencesPage' });

  const { userId } = await auth();
  if (!userId) {
    redirect(locale === routing.defaultLocale ? '/sign-in' : `/${locale}/sign-in`);
  }

  const prefs = await ensureEmailPreferences(userId);

  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
        <p className="mt-2 text-gray-600">{t('intro')}</p>
      </div>

      <EmailPreferencesForm
        initial={{
          alertsEnabled: prefs.alertsEnabled,
          dailyDigestEnabled: prefs.dailyDigestEnabled,
          weeklyDigestEnabled: prefs.weeklyDigestEnabled,
          timezone: prefs.timezone,
        }}
        labels={{
          alerts_enabled: t('alerts_enabled'),
          daily_digest: t('daily_digest'),
          weekly_digest: t('weekly_digest'),
          timezone: t('timezone'),
          save: t('save'),
          saving: t('saving'),
        }}
      />
    </main>
  );
}
