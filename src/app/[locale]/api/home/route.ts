import { NextResponse } from 'next/server';
import { getHomeData } from '@/features/home/queries';

export const GET = async () => {
  const data = await getHomeData();
  return NextResponse.json(data);
};
