import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { deleteAlertRule } from '@/features/account/alert-queries';

type RouteContext = { params: Promise<{ id: string }> };

export const DELETE = async (_request: Request, context: RouteContext) => {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  const ruleId = Number(id);
  if (!Number.isInteger(ruleId) || ruleId < 1) {
    return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
  }

  const ok = await deleteAlertRule(userId, ruleId);
  if (!ok) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
};
