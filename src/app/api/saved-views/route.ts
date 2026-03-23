import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { listSavedViewsForUser } from '@/features/account/saved-view-queries';
import { db } from '@/libs/DB';
import { userSavedViewsSchema } from '@/models/Schema';
import { savedViewBodySchema } from '@/validations/AccountApiValidation';

export const GET = async () => {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const views = await listSavedViewsForUser(userId);
  return NextResponse.json({ views });
};

export const POST = async (request: Request) => {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const json: unknown = await request.json();
  const parsed = savedViewBodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
  }

  const [inserted] = await db
    .insert(userSavedViewsSchema)
    .values({
      userId,
      name: parsed.data.name,
      pageType: parsed.data.pageType,
      queryString: parsed.data.queryString,
    })
    .returning({ id: userSavedViewsSchema.id });

  return NextResponse.json({ id: inserted?.id });
};
