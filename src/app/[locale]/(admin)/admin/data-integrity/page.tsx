import type { Metadata } from 'next';
import { and, desc, eq, gt, sql } from 'drizzle-orm';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { RunDataIntegrityChecksButton } from '@/components/admin/RunDataIntegrityChecksButton';
import { db } from '@/libs/DB';
import { dataQualityIssuesSchema } from '@/models/Schema';

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: 'AdminDataIntegrityPage' });
  return {
    title: t('meta_title'),
    description: t('meta_description'),
  };
}

export default async function AdminDataIntegrityPage(props: PageProps) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'AdminDataIntegrityPage' });

  const cutoff24h = sql`now() - interval '24 hours'`;

  const openIssuesRows = await db
    .select({
      id: dataQualityIssuesSchema.id,
      issueType: dataQualityIssuesSchema.issueType,
      entityType: dataQualityIssuesSchema.entityType,
      entitySlug: dataQualityIssuesSchema.entitySlug,
      severity: dataQualityIssuesSchema.severity,
      message: dataQualityIssuesSchema.message,
      status: dataQualityIssuesSchema.status,
      createdAt: dataQualityIssuesSchema.createdAt,
    })
    .from(dataQualityIssuesSchema)
    .where(eq(dataQualityIssuesSchema.status, 'open'))
    .orderBy(desc(dataQualityIssuesSchema.createdAt))
    .limit(50);

  const openCountRows = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(dataQualityIssuesSchema)
    .where(eq(dataQualityIssuesSchema.status, 'open'));

  const openCount = openCountRows[0]?.count ?? 0;

  const last24hOpenRows = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(dataQualityIssuesSchema)
    .where(
      and(
        eq(dataQualityIssuesSchema.status, 'open'),
        gt(dataQualityIssuesSchema.createdAt, cutoff24h),
      ),
    );

  const openLast24h = last24hOpenRows[0]?.count ?? 0;

  return (
    <main className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
          <p className="mt-1 text-gray-600">{t('intro')}</p>
        </div>
        <div>
          <RunDataIntegrityChecksButton />
        </div>
      </div>

      <div className="rounded-xl border border-gray-300 p-4">
        <div className="text-sm text-gray-600">{t('summary_open_count')}</div>
        <div className="mt-2 text-2xl font-semibold text-gray-900">{openCount}</div>
        <div className="mt-1 text-sm text-gray-500">
          {t('summary_open_last_24h', { count: openLast24h })}
        </div>
      </div>

      <section className="overflow-x-auto rounded-xl border border-gray-300">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-gray-700">{t('col_issue_type')}</th>
              <th className="px-4 py-3 text-gray-700">{t('col_entity')}</th>
              <th className="px-4 py-3 text-gray-700">{t('col_severity')}</th>
              <th className="px-4 py-3 text-gray-700">{t('col_created_at')}</th>
            </tr>
          </thead>
          <tbody>
            {openIssuesRows.length === 0
              ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 text-gray-500">
                      {t('empty')}
                    </td>
                  </tr>
                )
              : (
                  openIssuesRows.map(row => (
                    <tr key={row.id} className="border-t border-gray-200">
                      <td className="px-4 py-3 font-medium text-gray-900">
                        {row.issueType}
                      </td>
                      <td className="px-4 py-3 text-gray-700">
                        {row.entityType}
                        :
                        {row.entitySlug}
                      </td>
                      <td className="px-4 py-3 text-gray-700">{row.severity}</td>
                      <td className="px-4 py-3 text-gray-500">
                        {row.createdAt.toISOString()}
                      </td>
                    </tr>
                  ))
                )}
          </tbody>
        </table>
      </section>
    </main>
  );
}
