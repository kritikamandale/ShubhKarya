import { createHash } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { db, users } from '@/lib/db';
import { and, eq, gt, isNull, or } from 'drizzle-orm';
export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token');
  const rows =
    token && token.length === 64
      ? await db
          .update(users)
          .set({ isEmailVerified: true, emailVerificationToken: null })
          .where(
            and(
              or(
                eq(
                  users.emailVerificationToken,
                  'sha256:' + createHash('sha256').update(token).digest('hex')
                ),
                eq(users.emailVerificationToken, token)
              ),
              gt(users.createdAt, new Date(Date.now() - 86400000)),
              isNull(users.deletedAt)
            )
          )
          .returning({ id: users.id })
      : [];
  return NextResponse.redirect(
    new URL('/login?verification=' + (rows.length ? 'success' : 'expired'), req.url)
  );
}
