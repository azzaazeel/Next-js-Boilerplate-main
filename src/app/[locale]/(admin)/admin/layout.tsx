import type { Metadata } from 'next';
import { SignOutButton } from '@clerk/nextjs';
import { auth } from '@clerk/nextjs/server';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound, redirect } from 'next/navigation';
import { LocaleSwitcher } from '@/components/LocaleSwitcher';
import { getAdminAuth, isAdminRole } from '@/features/admin/admin-auth';
import { Link } from '@/libs/I18nNavigation';
import { routing } from '@/libs/I18nRouting';
import { BaseTemplate } from '@/templates/BaseTemplate';

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLayout(props: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await props.params;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'AdminLayout' });

  const { userId } = await auth();
  if (!userId) {
    redirect(locale === routing.defaultLocale ? '/sign-in' : `/${locale}/sign-in`);
  }

  const { role } = await getAdminAuth(userId);
  if (!isAdminRole(role)) {
    notFound();
  }

  return (
    <BaseTemplate
      leftNav={(
        <>
          <li>
            <Link
              href="/admin/"
              className="border-none text-gray-700 hover:text-gray-900"
            >
              {t('admin_overview_link')}
            </Link>
          </li>
          <li>
            <Link
              href="/admin/data-integrity/"
              className="border-none text-gray-700 hover:text-gray-900"
            >
              {t('data_integrity_link')}
            </Link>
          </li>
        </>
      )}
      rightNav={(
        <>
          <li>
            <SignOutButton>
              <button
                type="button"
                className="border-none text-gray-700 hover:text-gray-900"
              >
                {t('sign_out')}
              </button>
            </SignOutButton>
          </li>
          <li>
            <LocaleSwitcher />
          </li>
        </>
      )}
    >
      {props.children}
    </BaseTemplate>
  );
}
