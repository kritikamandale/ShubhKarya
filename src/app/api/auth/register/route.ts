import { rateLimit, RATE_LIMITS } from '@/lib/utils/rateLimit';
import { createHash } from 'node:crypto';
import { clientIP } from '@/lib/auth/request';
import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { nanoid } from 'nanoid';
import { eq, or } from 'drizzle-orm';
import { db, users, auditLogs } from '@/lib/db';
import { registerSchema } from '@/lib/validators/auth.schema';
import { sendVerificationEmail } from '@/lib/resend/client';
import { sendPhoneOTP, generateOTP } from '@/lib/twilio/client';

const limit = rateLimit(RATE_LIMITS.register);
export async function POST(request: NextRequest) {
  try {
    const ip = clientIP(request);

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { fullName, email, phone, password, role } = parsed.data;

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim();

    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(or(eq(users.email, cleanEmail), eq(users.phone, cleanPhone)))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json(
        { error: 'An account with these details already exists.' },
        { status: 409 }
      );
    }

    const limited = limit(request);
    if (limited) return limited;
    const [passwordHash, verificationToken, otp] = await Promise.all([
      bcrypt.hash(password, 12),
      Promise.resolve(nanoid(64)),
      Promise.resolve(generateOTP()),
    ]);

    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

    const newUser = await db.transaction(async (tx) => {
      const [created] = await tx
        .insert(users)
        .values({
          fullName: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          passwordHash,
          role: role as 'host' | 'vendor',
          emailVerificationToken:
            'sha256:' + createHash('sha256').update(verificationToken).digest('hex'),
          metadata: { termsAcceptedAt: new Date().toISOString() },
          phoneOtp: otp,
          otpExpiresAt,
        })
        .returning({ id: users.id, email: users.email, fullName: users.fullName });

      await tx.insert(auditLogs).values({
        userId: created.id,
        action: 'user.register',
        resourceType: 'user',
        resourceId: created.id,
        ipAddress: ip,
        userAgent: request.headers.get('user-agent') ?? undefined,
        success: true,
        metadata: { role },
      });
      return created;
    });
    await Promise.allSettled([
      sendVerificationEmail(newUser.email, newUser.fullName, verificationToken),
      sendPhoneOTP('+91' + cleanPhone, otp),
    ]);

    return NextResponse.json(
      { success: true, message: 'Account created successfully.' },
      { status: 201 }
    );
  } catch (err: unknown) {
    if ((err as { cause?: { code?: string } }).cause?.code === '23505')
      return NextResponse.json(
        { error: 'An account with these details already exists.' },
        { status: 409 }
      );
    return NextResponse.json({ error: 'Registration failed' }, { status: 500 });
  }
}
