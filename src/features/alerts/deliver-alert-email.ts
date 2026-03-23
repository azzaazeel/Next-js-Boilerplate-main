import { clerkClient } from '@clerk/nextjs/server';
import { and, eq } from 'drizzle-orm';
import { ensureEmailPreferences } from '@/features/account/email-preferences-queries';
import { sendAlertEmail } from '@/features/email/send-alert-email';
import { db } from '@/libs/DB';
import { emailDeliveriesSchema } from '@/models/Schema';

type DeliverAlertEmailInput = {
  userId: string;
  dedupeKey: string;
  subject: string;
  title: string;
  body: string;
  ctaUrl?: string;
};

async function getUserPrimaryEmail(userId: string): Promise<string | null> {
  const client = await clerkClient();
  const user = await client.users.getUser(userId);

  const primaryEmailId = user.primaryEmailAddressId;
  const emailAddresses = user.emailAddresses ?? [];
  const primaryEmail = primaryEmailId
    ? emailAddresses.find(e => e.id === primaryEmailId)
    : emailAddresses[0];

  return primaryEmail?.emailAddress ?? null;
}

export async function deliverAlertEmail(input: DeliverAlertEmailInput) {
  const prefs = await ensureEmailPreferences(input.userId);
  if (!prefs.alertsEnabled) {
    return { skipped: true, reason: 'alerts_disabled' as const };
  }

  // If we already delivered for the same dedupeKey, skip.
  const existing = await db
    .select({ id: emailDeliveriesSchema.id })
    .from(emailDeliveriesSchema)
    .where(
      and(
        eq(emailDeliveriesSchema.userId, input.userId),
        eq(emailDeliveriesSchema.type, 'alert'),
        eq(emailDeliveriesSchema.dedupeKey, input.dedupeKey),
      ),
    )
    .limit(1);

  if (existing[0]) {
    return { skipped: true, reason: 'duplicate' as const };
  }

  const [inserted] = await db
    .insert(emailDeliveriesSchema)
    .values({
      userId: input.userId,
      type: 'alert',
      subject: input.subject,
      status: 'queued',
      dedupeKey: input.dedupeKey,
    })
    .onConflictDoNothing({
      target: [
        emailDeliveriesSchema.userId,
        emailDeliveriesSchema.type,
        emailDeliveriesSchema.dedupeKey,
      ],
    })
    .returning({ id: emailDeliveriesSchema.id });

  if (!inserted) {
    return { skipped: true, reason: 'duplicate' as const };
  }

  const userEmail = await getUserPrimaryEmail(input.userId);
  if (!userEmail) {
    await db
      .update(emailDeliveriesSchema)
      .set({
        status: 'failed',
        errorMessage: 'missing_user_email',
      })
      .where(eq(emailDeliveriesSchema.id, inserted.id));

    return { skipped: true, reason: 'missing_user_email' as const };
  }

  try {
    const result = await sendAlertEmail({
      to: userEmail,
      subject: input.subject,
      title: input.title,
      body: input.body,
      ctaUrl: input.ctaUrl,
    });

    if ('skipped' in result && result.skipped) {
      await db
        .update(emailDeliveriesSchema)
        .set({ status: 'failed', errorMessage: result.reason })
        .where(eq(emailDeliveriesSchema.id, inserted.id));

      return { skipped: true, reason: result.reason };
    }

    // Resend returns { data, error }.
    const providerMessageId
      = 'data' in result && result.data && 'id' in result.data
        ? String(result.data.id)
        : null;

    const hadError = 'error' in result && result.error;
    await db
      .update(emailDeliveriesSchema)
      .set({
        providerMessageId: providerMessageId ?? undefined,
        status: hadError ? 'failed' : 'sent',
        errorMessage: hadError
          ? String((result as { error?: { message?: unknown } }).error?.message ?? 'unknown')
          : undefined,
        sentAt: hadError ? undefined : new Date(),
      })
      .where(eq(emailDeliveriesSchema.id, inserted.id));

    return { ok: true };
  } catch (e) {
    await db
      .update(emailDeliveriesSchema)
      .set({
        status: 'failed',
        errorMessage: e instanceof Error ? e.message : 'unknown',
      })
      .where(eq(emailDeliveriesSchema.id, inserted.id));

    return { ok: false };
  }
}
