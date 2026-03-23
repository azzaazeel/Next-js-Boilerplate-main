import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { deleteSavedView } from '@/features/account/saved-view-queries';

type RouteContext = { params: Promise<{ id: string }> };

export const DELETE = async (_request: Request, context: RouteContext) => {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  const viewId = Number(id);
  if (!Number.isInteger(viewId) || viewId < 1) {
    return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
  }

  const ok = await deleteSavedView(userId, viewId);
  if (!ok) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
};
