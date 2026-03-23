import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { listAlertRulesForUser, setAlertRuleEnabled } from '@/features/account/alert-queries';
import { db } from '@/libs/DB';
import { userAlertRulesSchema } from '@/models/Schema';
import { alertCreateBodySchema, alertPatchBodySchema } from '@/validations/AccountApiValidation';

export const GET = async () => {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const rules = await listAlertRulesForUser(userId);
  return NextResponse.json({ rules });
};

export const POST = async (request: Request) => {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const json: unknown = await request.json();
  const parsed = alertCreateBodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
  }

  const threshold = String(parsed.data.thresholdValue);

  const [inserted] = await db
    .insert(userAlertRulesSchema)
    .values({
      userId,
      entityType: parsed.data.entityType,
      entitySlug: parsed.data.entitySlug,
      ruleType: parsed.data.ruleType,
      thresholdValue: threshold,
      isEnabled: true,
    })
    .returning({ id: userAlertRulesSchema.id });

  return NextResponse.json({ id: inserted?.id });
};

export const PATCH = async (request: Request) => {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const json: unknown = await request.json();
  const parsed = alertPatchBodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
  }

  const ok = await setAlertRuleEnabled(userId, parsed.data.id, parsed.data.isEnabled);
  if (!ok) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
};
