import { auth } from '@clerk/nextjs/server';
import { and, eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { db } from '@/libs/DB';
import { userWatchlistItemsSchema } from '@/models/Schema';
import { watchlistBodySchema, watchlistDeleteBodySchema } from '@/validations/AccountApiValidation';

export const GET = async () => {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const items = await db
    .select()
    .from(userWatchlistItemsSchema)
    .where(eq(userWatchlistItemsSchema.userId, userId));

  return NextResponse.json({ items });
};

export const POST = async (request: Request) => {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const json: unknown = await request.json();
  const parsed = watchlistBodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
  }

  await db
    .insert(userWatchlistItemsSchema)
    .values({
      userId,
      entityType: parsed.data.entityType,
      entitySlug: parsed.data.entitySlug,
    })
    .onConflictDoNothing();

  return NextResponse.json({ ok: true });
};

export const DELETE = async (request: Request) => {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const json: unknown = await request.json();
  const parsed = watchlistDeleteBodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
  }

  await db
    .delete(userWatchlistItemsSchema)
    .where(
      and(
        eq(userWatchlistItemsSchema.userId, userId),
        eq(userWatchlistItemsSchema.entityType, parsed.data.entityType),
        eq(userWatchlistItemsSchema.entitySlug, parsed.data.entitySlug),
      ),
    );

  return NextResponse.json({ ok: true });
};
