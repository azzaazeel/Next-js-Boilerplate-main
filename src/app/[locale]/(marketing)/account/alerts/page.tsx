import type { Metadata } from 'next';
import { auth } from '@clerk/nextjs/server';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { AlertRuleActions } from '@/components/account/AlertRuleActions';
import { listAlertRulesForUser } from '@/features/account/alert-queries';
import { routing } from '@/libs/I18nRouting';

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: 'AccountAlertsPage' });
  return {
    title: t('meta_title'),
    description: t('meta_description'),
  };
}

export default async function AccountAlertsPage(props: PageProps) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'AccountAlertsPage' });

  const { userId } = await auth();
  if (!userId) {
    redirect(locale === routing.defaultLocale ? '/sign-in' : `/${locale}/sign-in`);
  }

  const rules = await listAlertRulesForUser(userId);

  return (
    <main className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
      <p className="text-gray-600">{t('intro')}</p>

      {rules.length === 0
        ? (
            <p className="text-sm text-gray-500">{t('empty')}</p>
          )
        : (
            <ul className="space-y-4">
              {rules.map(rule => (
                <li
                  key={rule.id}
                  className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="text-sm text-gray-800">
                    <div className="font-medium text-gray-900">
                      {t('rule_label', { id: rule.id })}
                    </div>
                    <div className="mt-1 text-gray-600">
                      {rule.entityType}
                      {' · '}
                      {rule.entitySlug}
                    </div>
                    <div className="mt-1">
                      {t('rule_type')}
                      {': '}
                      {rule.ruleType}
                    </div>
                    <div className="mt-1">
                      {t('threshold')}
                      {': '}
                      {rule.thresholdValue}
                    </div>
                    {rule.lastTriggeredAt
                      ? (
                          <div className="mt-1 text-xs text-gray-500">
                            {t('last_triggered')}
                            {': '}
                            {rule.lastTriggeredAt.toISOString()}
                          </div>
                        )
                      : null}
                  </div>
                  <AlertRuleActions
                    ruleId={rule.id}
                    initialEnabled={rule.isEnabled}
                    labels={{
                      enable: t('action_enable'),
                      disable: t('action_disable'),
                      delete_rule: t('action_delete'),
                      busy: t('action_busy'),
                    }}
                  />
                </li>
              ))}
            </ul>
          )}
    </main>
  );
}
