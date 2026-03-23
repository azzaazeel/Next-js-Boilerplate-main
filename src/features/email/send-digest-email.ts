import type { DigestEmailProps } from '@/emails/digest-email';
import { DigestEmail } from '@/emails/digest-email';
import { resend } from '@/libs/email';
import { Env } from '@/libs/Env';

type SendDigestEmailInput = {
  to: string;
  subject: string;
  heading: string;
  intro?: string;
  sections: DigestEmailProps['sections'];
};

export async function sendDigestEmail(input: SendDigestEmailInput) {
  if (!resend) {
    return { skipped: true, reason: 'missing_resend_api_key' as const };
  }

  const from
    = Env.EMAIL_DIGEST_FROM ?? 'TradeCS2 Digest <digest@localhost>';

  const result = await resend.emails.send({
    from,
    to: input.to,
    subject: input.subject,
    react: DigestEmail({
      heading: input.heading,
      intro: input.intro,
      sections: input.sections,
    }),
  });

  return result;
}
