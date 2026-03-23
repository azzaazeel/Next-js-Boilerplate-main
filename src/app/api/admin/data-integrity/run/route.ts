import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { getAdminAuth, isAdminRole } from '@/features/admin/admin-auth';
import { runDataIntegrityChecks } from '@/features/ops/run-data-integrity-checks';

export const POST = async () => {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { role } = await getAdminAuth(userId);
  if (!isAdminRole(role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const result = await runDataIntegrityChecks();
  return NextResponse.json({ result });
};
