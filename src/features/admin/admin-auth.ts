import { clerkClient } from '@clerk/nextjs/server';

export type AdminAuthResult = {
  userId: string;
  role: string | null;
};

const getStringRole = (value: unknown): string | null =>
  typeof value === 'string' && value.length > 0 ? value : null;

/** Resolves admin role from Clerk user metadata (P17). */
export async function getAdminAuth(userId: string): Promise<AdminAuthResult> {
  const client = await clerkClient();
  const user = await client.users.getUser(userId);

  const publicRole = getStringRole(
    (user.publicMetadata as Record<string, unknown> | undefined)?.role,
  );
  const privateRole = getStringRole(
    (user.privateMetadata as Record<string, unknown> | undefined)?.role,
  );

  return { userId, role: publicRole ?? privateRole };
}

export const isAdminRole = (role: string | null): boolean => role === 'admin';
