import { authConfigured } from '@/lib/auth/readiness';
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sql } from 'drizzle-orm';
import { redis } from '@/lib/redis/client';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  const checks: Record<string, 'ok' | 'error'> = {};
  checks.auth = authConfigured() ? 'ok' : 'error';
  const details: Record<string, string> = {};

  // ── Database ────────────────────────────────────────────────────────────────
  try {
    await db.execute(sql`SELECT u.password_hash, s.refresh_token_hash, e.pass_code, e.milestones, r.digest, a.action, v.slug, b.service_date FROM users u, user_sessions s, events e, password_resets r, audit_logs a, vendors v, bookings b LIMIT 0`);
    checks.database = 'ok';
  } catch (err) {
    checks.database = 'error';
    details.database = (err as Error).message;
  }

  // ── Redis ───────────────────────────────────────────────────────────────────
  try {
    if (!process.env.REDIS_URL) throw new Error('Redis URL is unset');
    const pong = await redis.ping();
    checks.redis = pong === 'PONG' ? 'ok' : 'error';
  } catch (err) {
    checks.redis = 'error';
    details.redis = (err as Error).message;
  }

  const healthy = Object.values(checks).every((s) => s === 'ok');

  return NextResponse.json(
    {
      status: healthy ? 'healthy' : 'degraded',
      checks,
      ...(Object.keys(details).length > 0 && process.env.NODE_ENV !== 'production'
        ? { details }
        : {}),
      timestamp: new Date().toISOString(),
      version: process.env.NEXT_PUBLIC_APP_VERSION ?? '0.1.0',
    },
    { status: healthy ? 200 : 503 },
  );
}
