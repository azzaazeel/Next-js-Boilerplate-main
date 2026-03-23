import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { ensureEmailPreferences, getEmailPreferences, updateEmailPreferences } from '@/features/account/email-preferences-queries';
import { emailPreferencesPatchBodySchema } from '@/validations/AccountApiValidation';

export const GET = async () => {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const prefs = await ensureEmailPreferences(userId);
  return NextResponse.json({ preferences: prefs });
};

export const POST = async (request: Request) => {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const json: unknown = await request.json();
  const parsed = emailPreferencesPatchBodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
  }

  const ok = await updateEmailPreferences(userId, parsed.data);
  if (!ok) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const prefs = await getEmailPreferences(userId);
  return NextResponse.json({ preferences: prefs });
};
