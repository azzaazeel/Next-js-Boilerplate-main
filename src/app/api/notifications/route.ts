import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { listNotificationsForUser, setNotificationRead } from '@/features/account/notification-queries';
import { notificationPatchSchema } from '@/validations/AccountApiValidation';

export const GET = async () => {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const notifications = await listNotificationsForUser(userId);
  return NextResponse.json({ notifications });
};

export const PATCH = async (request: Request) => {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const json: unknown = await request.json();
  const parsed = notificationPatchSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
  }

  const ok = await setNotificationRead(userId, parsed.data.id, parsed.data.isRead);
  if (!ok) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
};
