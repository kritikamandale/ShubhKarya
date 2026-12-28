import { NextRequest } from 'next/server';
import { db, users, userSessions } from '@/lib/db';
import { eq, sql, and, isNull } from 'drizzle-orm';
import { randomBytes, createHash } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { ForgotPasswordSchema, ResetPasswordSchema } from '@/lib/validators/auth.schema';
import { rateLimiter } from '@/lib/utils/rateLimit';
import { sendPasswordResetEmail } from '@/lib/resend/client';
const digest = (token: string) => createHash('sha256').update(token).digest('hex');
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const limit = await rateLimiter(body?.password ? 'general' : 'forgot-password', req);
  if (limit) return limit;
  if (body?.password) {
    const parsed = ResetPasswordSchema.safeParse(body);
    if (!parsed.success)
      return Response.json({ error: parsed.error.issues[0].message }, { status: 422 });
    const { token, password } = parsed.data;
    const changed = await db.transaction(async (tx) => {
      const result = await tx.execute<{ user_id: string }>(
        sql`delete from password_resets where digest=${digest(token)} and expires_at>now() returning user_id`
      );
      const id = result.rows[0]?.user_id;
      if (!id) return false;
      const passwordHash = await bcrypt.hash(password, 12);
      await tx
        .update(users)
        .set({ passwordHash, failedLoginAttempts: 0, lockedUntil: null, updatedAt: new Date() })
        .where(eq(users.id, id));
      await tx.update(userSessions).set({ isValid: false }).where(eq(userSessions.userId, id));
      return true;
    });
    return changed
      ? Response.json({ success: true })
      : Response.json({ error: 'This link has expired or already been used.' }, { status: 400 });
  }
  const parsed = ForgotPasswordSchema.safeParse(body);
  if (!parsed.success)
    return Response.json({ error: 'Check your email address.' }, { status: 422 });
  if (!process.env.RESEND_API_KEY || !process.env.NEXT_PUBLIC_APP_URL)
    return Response.json(
      { error: 'Password recovery email is currently unavailable.' },
      { status: 503 }
    );
  try {
    const [user] = await db
      .select({ id: users.id, email: users.email })
      .from(users)
      .where(
        and(eq(users.email, parsed.data.email), eq(users.isActive, true), isNull(users.deletedAt))
      );
    if (!user) return Response.json({ success: true });
    const token = randomBytes(32).toString('hex');
    await db.execute(
      sql`insert into password_resets(user_id,digest,expires_at) values (${user.id},${digest(token)},now()+interval '1 hour') on conflict(user_id) do update set digest=excluded.digest,expires_at=excluded.expires_at`
    );
    await sendPasswordResetEmail(user.email, 'there', token);
  } catch {
    console.error('Password recovery failed');
    return Response.json({ error: 'Password recovery is temporarily unavailable.' }, { status: 503 });
  }
  return Response.json({ success: true });
}
