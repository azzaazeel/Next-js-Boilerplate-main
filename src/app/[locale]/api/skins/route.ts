import { NextResponse } from 'next/server';
import { listSkins } from '@/features/skins/queries';

export const GET = async () => {
  const result = await listSkins();
  return NextResponse.json(result);
};
