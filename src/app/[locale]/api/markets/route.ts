import { NextResponse } from 'next/server';
import { listMarkets } from '@/features/markets/queries';

export const GET = async () => {
  const data = await listMarkets();
  return NextResponse.json(data);
};
