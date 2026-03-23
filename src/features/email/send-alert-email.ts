import { AlertEmail } from '@/emails/alert-email';
import { resend } from '@/libs/email';
import { Env } from '@/libs/Env';

type SendAlertEmailInput = {
  to: string;
  subject: string;
  title: string;
  body: string;
  ctaUrl?: string;
};

export async function sendAlertEmail(input: SendAlertEmailInput) {
  if (!resend) {
    return { skipped: true, reason: 'missing_resend_api_key' as const };
  }

  const from
    = Env.EMAIL_ALERTS_FROM ?? 'TradeCS2 Alerts <alerts@localhost>';

  const result = await resend.emails.send({
    from,
    to: input.to,
    subject: input.subject,
    react: AlertEmail({
      title: input.title,
      body: input.body,
      ctaUrl: input.ctaUrl,
    }),
  });

  return result;
}
