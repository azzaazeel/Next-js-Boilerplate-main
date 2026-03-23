import type { Metadata } from 'next';
import { and, eq, gt, lt, sql } from 'drizzle-orm';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { db } from '@/libs/DB';
import {
  dataQualityIssuesSchema,
  emailDeliveriesSchema,
  jobRunsSchema,
  marketsSchema,
  marketSyncRunsSchema,
  searchEventsSchema,
  variantAggregatesSchema,
} from '@/models/Schema';

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: 'AdminOverviewPage' });
  return {
    title: t('meta_title'),
    description: t('meta_description'),
  };
}

export default async function AdminOverviewPage(props: PageProps) {
  const { locale } = await props.params;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'AdminOverviewPage' });

  const cutoff24h = sql`now() - interval '24 hours'`;

  const activeMarketsRows = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(marketsSchema)
    .where(eq(marketsSchema.isActive, true));

  const failedJobsRows = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(jobRunsSchema)
    .where(
      and(
        eq(jobRunsSchema.status, 'failed'),
        gt(jobRunsSchema.startedAt, cutoff24h),
      ),
    );

  const staleAggregatesRows = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(variantAggregatesSchema)
    .where(lt(variantAggregatesSchema.updatedAt, cutoff24h));

  const failedEmailsRows = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(emailDeliveriesSchema)
    .where(
      and(
        eq(emailDeliveriesSchema.status, 'failed'),
        gt(emailDeliveriesSchema.createdAt, cutoff24h),
      ),
    );

  const openDataIssuesRows = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(dataQualityIssuesSchema)
    .where(eq(dataQualityIssuesSchema.status, 'open'));

  const totalSearchesRows = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(searchEventsSchema)
    .where(gt(searchEventsSchema.createdAt, cutoff24h));

  const failedMarketSyncsRows = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(marketSyncRunsSchema)
    .where(
      and(
        eq(marketSyncRunsSchema.status, 'failed'),
        gt(marketSyncRunsSchema.startedAt, cutoff24h),
      ),
    );

  const activeMarkets = activeMarketsRows[0]?.count ?? 0;
  const failedJobs = failedJobsRows[0]?.count ?? 0;
  const staleAggregates = staleAggregatesRows[0]?.count ?? 0;
  const failedEmails = failedEmailsRows[0]?.count ?? 0;
  const openDataIssues = openDataIssuesRows[0]?.count ?? 0;
  const totalSearches = totalSearchesRows[0]?.count ?? 0;
  const failedMarketSyncs = failedMarketSyncsRows[0]?.count ?? 0;

  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
        <p className="mt-1 text-gray-600">{t('intro')}</p>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-gray-300 p-4">
          <div className="text-sm text-gray-600">{t('card_active_markets')}</div>
          <div className="mt-2 text-2xl font-semibold text-gray-900">
            {activeMarkets}
          </div>
        </div>
        <div className="rounded-xl border border-gray-300 p-4">
          <div className="text-sm text-gray-600">{t('card_failed_jobs_24h')}</div>
          <div className="mt-2 text-2xl font-semibold text-gray-900">
            {failedJobs}
          </div>
        </div>
        <div className="rounded-xl border border-gray-300 p-4">
          <div className="text-sm text-gray-600">
            {t('card_stale_aggregates')}
          </div>
          <div className="mt-2 text-2xl font-semibold text-gray-900">
            {staleAggregates}
          </div>
        </div>
        <div className="rounded-xl border border-gray-300 p-4">
          <div className="text-sm text-gray-600">{t('card_failed_emails_24h')}</div>
          <div className="mt-2 text-2xl font-semibold text-gray-900">
            {failedEmails}
          </div>
        </div>
        <div className="rounded-xl border border-gray-300 p-4">
          <div className="text-sm text-gray-600">{t('card_open_data_issues')}</div>
          <div className="mt-2 text-2xl font-semibold text-gray-900">
            {openDataIssues}
          </div>
        </div>
        <div className="rounded-xl border border-gray-300 p-4">
          <div className="text-sm text-gray-600">{t('card_total_searches_24h')}</div>
          <div className="mt-2 text-2xl font-semibold text-gray-900">
            {totalSearches}
          </div>
        </div>
        <div className="rounded-xl border border-gray-300 p-4 sm:col-span-2 lg:col-span-1">
          <div className="text-sm text-gray-600">
            {t('card_failed_market_syncs_24h')}
          </div>
          <div className="mt-2 text-2xl font-semibold text-gray-900">
            {failedMarketSyncs}
          </div>
        </div>
      </section>
    </main>
  );
}
