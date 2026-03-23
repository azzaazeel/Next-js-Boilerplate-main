import type { Metadata } from 'next';
import { auth } from '@clerk/nextjs/server';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { PortfolioHoldingsTable } from '@/components/portfolio/PortfolioHoldingsTable';
import { PortfolioSummaryCards } from '@/components/portfolio/PortfolioSummaryCards';
import { PortfolioTopMovers } from '@/components/portfolio/PortfolioTopMovers';
import { mapPortfolioValuation } from '@/features/portfolio/portfolio-mapper';
import { getPortfolioValuation } from '@/features/portfolio/portfolio-queries';
import { Link } from '@/libs/I18nNavigation';
import { routing } from '@/libs/I18nRouting';

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({ locale, namespace: 'AccountPortfolioPage' });
  return {
    title: t('meta_title'),
    description: t('meta_description'),
  };
}

export default async function AccountPortfolioPage(props: PageProps) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'AccountPortfolioPage' });

  const { userId } = await auth();
  if (!userId) {
    redirect(locale === routing.defaultLocale ? '/sign-in' : `/${locale}/sign-in`);
  }

  const raw = await getPortfolioValuation(userId);
  const mapped = mapPortfolioValuation(raw);

  const tableLabels = {
    empty: t('table_empty'),
    col_variant: t('col_variant'),
    col_qty: t('col_qty'),
    col_buy: t('col_buy'),
    col_current: t('col_current'),
    col_cost: t('col_cost'),
    col_value: t('col_value'),
    col_pnl: t('col_pnl'),
    col_7d: t('col_7d'),
    col_best_market: t('col_best_market'),
    col_actions: t('col_actions'),
    delete: t('delete'),
    delete_busy: t('delete_busy'),
  };

  return (
    <main className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
          <p className="mt-1 text-gray-600">{t('intro')}</p>
        </div>
        <Link
          href="/account/portfolio/add"
          className="inline-flex items-center justify-center rounded-xl border border-gray-900 px-4 py-2 text-sm font-medium text-gray-900"
        >
          {t('add_button')}
        </Link>
      </div>

      <PortfolioSummaryCards
        totalCost={mapped.summary.totalCost}
        totalValue={mapped.summary.totalValue}
        totalPnl={mapped.summary.totalPnl}
        totalPnlPercent={mapped.summary.totalPnlPercent}
        holdingsCount={mapped.summary.holdingsCount}
        labels={{
          total_cost: t('summary_total_cost'),
          current_value: t('summary_current_value'),
          unrealized_pnl: t('summary_unrealized_pnl'),
          pnl_percent: t('summary_pnl_percent'),
          holdings_count: t('summary_holdings_count'),
        }}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <PortfolioTopMovers
          title={t('movers_winners')}
          empty={t('movers_empty')}
          items={mapped.winners}
        />
        <PortfolioTopMovers
          title={t('movers_losers')}
          empty={t('movers_empty')}
          items={mapped.losers}
        />
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-900">{t('holdings_title')}</h2>
        <PortfolioHoldingsTable items={mapped.items} labels={tableLabels} />
      </section>
    </main>
  );
}
