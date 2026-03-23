import { auth } from '@clerk/nextjs/server';
import { and, eq, sql } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { ensureDefaultPortfolio, variantSlugExists } from '@/features/portfolio/portfolio-queries';
import { db } from '@/libs/DB';
import { userPortfolioItemsSchema } from '@/models/Schema';
import {
  portfolioItemDeleteBodySchema,
  portfolioItemPostBodySchema,
} from '@/validations/AccountApiValidation';

export const POST = async (request: Request) => {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const json: unknown = await request.json();
  const parsed = portfolioItemPostBodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
  }

  const exists = await variantSlugExists(parsed.data.variantSlug);
  if (!exists) {
    return NextResponse.json({ error: 'Unknown variant' }, { status: 404 });
  }

  const portfolio = await ensureDefaultPortfolio(userId);
  const buyPriceStr
    = parsed.data.buyPrice != null
      ? String(parsed.data.buyPrice)
      : null;

  await db
    .insert(userPortfolioItemsSchema)
    .values({
      portfolioId: portfolio.id,
      variantSlug: parsed.data.variantSlug,
      quantity: parsed.data.quantity,
      buyPrice: buyPriceStr,
      buyCurrency: parsed.data.buyCurrency ?? 'USD',
      notes: parsed.data.notes ?? null,
    })
    .onConflictDoUpdate({
      target: [
        userPortfolioItemsSchema.portfolioId,
        userPortfolioItemsSchema.variantSlug,
      ],
      set: {
        quantity: sql`excluded.quantity`,
        buyPrice: sql`excluded.buy_price`,
        buyCurrency: sql`excluded.buy_currency`,
        notes: sql`excluded.notes`,
        updatedAt: new Date(),
      },
    });

  return NextResponse.json({ ok: true });
};

export const DELETE = async (request: Request) => {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const json: unknown = await request.json();
  const parsed = portfolioItemDeleteBodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
  }

  const portfolio = await ensureDefaultPortfolio(userId);

  const result = await db
    .delete(userPortfolioItemsSchema)
    .where(
      and(
        eq(userPortfolioItemsSchema.portfolioId, portfolio.id),
        eq(userPortfolioItemsSchema.variantSlug, parsed.data.variantSlug),
      ),
    )
    .returning({ id: userPortfolioItemsSchema.id });

  if (result.length === 0) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
};
