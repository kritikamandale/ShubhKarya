import { rateLimit } from '@/lib/utils/rateLimit';
import type { NextRequest } from 'next/server';
import { and, eq, isNull } from 'drizzle-orm';
import { db, events } from '@/lib/db';
import { parsePass, progress } from '@/lib/events/pass';

const check = rateLimit({ windowMs: 60000, max: 40 });

export async function POST(request: NextRequest) {
  const limited = check(request);
  if (limited) return limited;
  const code = parsePass((await request.json().catch(() => null))?.id);
  if (!code) return Response.json({ error: 'Check the full Event ID.' }, { status: 400 });
  try {
    const [row] = await db
      .select({ status: events.status, milestones: events.milestones })
      .from(events)
      .where(and(eq(events.passCode, code), isNull(events.deletedAt)))
      .limit(1);
    if (!row) return Response.json({ error: 'No matching event.' }, { status: 404 });
    return Response.json(progress(row), { headers: { 'Cache-Control': 'private, no-store' } });
  } catch {
    return Response.json(
      { error: 'Tracking is unavailable. Please try again later.' },
      { status: 503 }
    );
  }
}
