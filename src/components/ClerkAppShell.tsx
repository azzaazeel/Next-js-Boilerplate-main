import { ClerkProvider } from '@clerk/nextjs';
import { routing } from '@/libs/I18nRouting';
import { ClerkLocalizations } from '@/utils/AppConfig';

/**
 * Wraps the app with Clerk (locale-aware sign-in URLs).
 * @param props
 * @param props.locale
 * @param props.children
 */
export function ClerkAppShell(props: { locale: string; children: React.ReactNode }) {
  const clerkLocale
    = ClerkLocalizations.supportedLocales[props.locale] ?? ClerkLocalizations.defaultLocale;

  let signInUrl = '/sign-in';
  let signUpUrl = '/sign-up';
  let dashboardUrl = '/dashboard';
  let afterSignOutUrl = '/';

  if (props.locale !== routing.defaultLocale) {
    signInUrl = `/${props.locale}${signInUrl}`;
    signUpUrl = `/${props.locale}${signUpUrl}`;
    dashboardUrl = `/${props.locale}${dashboardUrl}`;
    afterSignOutUrl = `/${props.locale}${afterSignOutUrl}`;
  }

  return (
    <ClerkProvider
      appearance={{
        cssLayerName: 'clerk',
      }}
      localization={clerkLocale}
      signInUrl={signInUrl}
      signUpUrl={signUpUrl}
      signInFallbackRedirectUrl={dashboardUrl}
      signUpFallbackRedirectUrl={dashboardUrl}
      afterSignOutUrl={afterSignOutUrl}
    >
      {props.children}
    </ClerkProvider>
  );
}
