import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { mapPortfolioValuation } from '@/features/portfolio/portfolio-mapper';
import { getPortfolioValuation } from '@/features/portfolio/portfolio-queries';

export const GET = async () => {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const raw = await getPortfolioValuation(userId);
  return NextResponse.json({ valuation: mapPortfolioValuation(raw) });
};
