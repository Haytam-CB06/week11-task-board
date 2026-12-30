import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { fail } from './errors';
import { createSession, deleteSession, findSession, findUserByEmail } from './repositories/auth';
import type { Result } from './result';

const SESSION_DAYS = 7;
const SESSION_COOKIE = 'session';
// Match the cost of checking a password even if the email has no account.
const DUMMY_HASH = '$2b$12$beL10jY7iTgwou9qx.czcOsOgveGmtGB1cpsOLbCJOVclguegcamy';

export type CurrentUser = { id: number; name: string; email: string };

export async function login(email: string, password: string): Promise<Result<{ id: number }>> {
  const user = await findUserByEmail(email);
  const passwordMatches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user?.passwordHash || !passwordMatches) {
    return fail('INVALID_LOGIN');
  }

  const id = randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await createSession({ id, userId: user.id, expiresAt });
  cookies().set(SESSION_COOKIE, id, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt,
  });
  return { ok: true, data: { id: user.id } };
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const id = cookies().get(SESSION_COOKIE)?.value;
  if (!id) return null;

  const session = await findSession(id);
  if (!session || session.expiresAt.getTime() <= Date.now()) return null;
  return session.user;
}

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  return user;
}

export async function logout(): Promise<void> {
  const cookieStore = cookies();
  const id = cookieStore.get(SESSION_COOKIE)?.value;
  if (id) await deleteSession(id);
  cookieStore.delete(SESSION_COOKIE);
}
