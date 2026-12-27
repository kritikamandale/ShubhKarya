import { cookies } from 'next/headers';
import { createHash, randomUUID } from 'node:crypto';
import { eq, and, gt, isNull } from 'drizzle-orm';
import { db, userSessions, users } from '@/lib/db';
import { signAccessToken, signRefreshToken, verifyRefreshToken, verifyAccessToken } from './jwt';
import type { UserRole } from '@/types/auth.types';

const ACCESS_COOKIE = 'milap_session';
const REFRESH_COOKIE = 'milap_refresh';
const CSRF_COOKIE = 'milap_csrf';

export const BASE_COOKIE = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
} as const;

// ─── Cookie helpers ────────────────────────────────────────────────────────────

export async function setSessionCookies(accessToken: string, refreshToken: string): Promise<void> {
  const jar = await cookies();

  jar.set(ACCESS_COOKIE, accessToken, {
    ...BASE_COOKIE,
    path: '/',
    maxAge: 15 * 60,
  });

  jar.set(REFRESH_COOKIE, refreshToken, {
    ...BASE_COOKIE,
    path: '/',
    maxAge: 7 * 24 * 60 * 60,
  });
}

export async function clearSessionCookies(): Promise<void> {
  const jar = await cookies();
  jar.delete(ACCESS_COOKIE);
  jar.delete(REFRESH_COOKIE);
  jar.delete(CSRF_COOKIE);
}

export async function getAccessToken(): Promise<string | null> {
  const jar = await cookies();
  return jar.get(ACCESS_COOKIE)?.value ?? null;
}

export async function getRawRefreshToken(): Promise<string | null> {
  const jar = await cookies();
  return jar.get(REFRESH_COOKIE)?.value ?? null;
}

// ─── CSRF double-submit cookie ─────────────────────────────────────────────────

export async function setCSRFCookie(token: string): Promise<void> {
  const jar = await cookies();
  jar.set(CSRF_COOKIE, token, {
    httpOnly: false, // must be readable by JS so the client can include it in headers
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 15 * 60,
  });
}

// ─── DB session management ────────────────────────────────────────────────────

export interface DeviceInfo {
  userAgent?: string;
  platform?: string;
}

const digest = (value: string) => createHash('sha256').update(value).digest('hex');
const expiration = () => new Date(Date.now() + 7 * 86400000);

export async function createSession(
  sub: string,
  role: UserRole,
  email: string,
  deviceInfo: DeviceInfo,
  ipAddress?: string
) {
  const sid = randomUUID(),
    claims = { sub, role, email, sid };
  const [accessToken, refreshToken] = await Promise.all([
    signAccessToken(claims),
    signRefreshToken(claims),
  ]);
  await db
    .insert(userSessions)
    .values({
      id: sid,
      userId: sub,
      refreshTokenHash: digest(refreshToken),
      deviceInfo: { ...deviceInfo },
      ipAddress,
      userAgent: deviceInfo.userAgent,
      expiresAt: expiration(),
    });
  return { accessToken, refreshToken };
}

// Resolve the current role and check revocation even during the access token lifetime.
async function current(token: string, refresh: boolean) {
  const claims = await (refresh ? verifyRefreshToken(token) : verifyAccessToken(token)).catch(
    () => null
  );
  if (!claims?.sid) return null;
  const [row] = await db
    .select({ sid: userSessions.id, sub: users.id, role: users.role, email: users.email })
    .from(userSessions)
    .innerJoin(users, eq(users.id, userSessions.userId))
    .where(
      and(
        eq(userSessions.id, claims.sid),
        eq(users.id, claims.sub),
        eq(users.isActive, true),
        isNull(users.deletedAt),
        eq(userSessions.isValid, true),
        gt(userSessions.expiresAt, new Date()),
        refresh ? eq(userSessions.refreshTokenHash, digest(token)) : undefined
      )
    );
  return row ? { row, claims } : null;
}

export async function resolveSession(access?: string, refresh?: string) {
  const active = access ? await current(access, false) : null;
  if (active && active.claims.role === active.row.role && active.claims.email === active.row.email)
    return { user: active.row };
  // Parallel requests may renew access without competing for refresh-token rotation.
  const source = active ?? (refresh ? await current(refresh, true) : null);
  return source ? { user: source.row, renewed: await signAccessToken(source.row) } : null;
}

export async function refreshSession(raw: string) {
  const source = await current(raw, true);
  if (!source) return null;
  const [accessToken, refreshToken] = await Promise.all([
    signAccessToken(source.row),
    signRefreshToken(source.row),
  ]);
  const changed = await db
    .update(userSessions)
    .set({ refreshTokenHash: digest(refreshToken), expiresAt: expiration() })
    .where(and(eq(userSessions.refreshTokenHash, digest(raw)), eq(userSessions.isValid, true)))
    .returning({ id: userSessions.id });
  return changed.length ? { accessToken, refreshToken } : null;
}
export async function destroySession(raw: string) {
  await db
    .update(userSessions)
    .set({ isValid: false })
    .where(eq(userSessions.refreshTokenHash, digest(raw)));
}
export async function destroyAllSessions(userId: string) {
  await db.update(userSessions).set({ isValid: false }).where(eq(userSessions.userId, userId));
}
