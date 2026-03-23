'use client';

import { SignedIn } from '@clerk/nextjs';
import { useTranslations } from 'next-intl';
import { Link } from '@/libs/I18nNavigation';

/** Account shortcuts next to sign-in (marketing layout). */
export function MarketingUserNav() {
  const t = useTranslations('AccountNav');

  return (
    <>
      <SignedIn>
        <li>
          <Link
            href="/account/watchlist"
            className="border-none text-gray-700 hover:text-gray-900"
          >
            {t('watchlist_link')}
          </Link>
        </li>
        <li>
          <Link
            href="/account/alerts"
            className="border-none text-gray-700 hover:text-gray-900"
          >
            {t('alerts_link')}
          </Link>
        </li>
        <li>
          <Link
            href="/account/portfolio"
            className="border-none text-gray-700 hover:text-gray-900"
          >
            {t('portfolio_link')}
          </Link>
        </li>
      </SignedIn>
    </>
  );
}
