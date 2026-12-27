import { db, events, bookings, payments, budgetItems } from '@/lib/db';
import { and, eq, isNull, isNotNull } from 'drizzle-orm';
export async function GET(req: Request, { params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const user = req.headers.get('x-user-id');
  if (!user) return Response.json({ error: 'Sign in required' }, { status: 401 });
  const [row] = await db
    .select({ host: events.hostId })
    .from(events)
    .where(and(eq(events.id, eventId), isNull(events.deletedAt)));
  if (!row || (row.host !== user && req.headers.get('x-user-role') !== 'super_admin'))
    return Response.json({ error: 'Not found' }, { status: 404 });
  const [contracts, receipts, transactions] = await Promise.all([
    db
      .select({ name: bookings.serviceDate, url: bookings.contractUrl })
      .from(bookings)
      .where(and(eq(bookings.eventId, eventId), isNotNull(bookings.contractUrl))),
    db
      .select({ name: budgetItems.itemName, url: budgetItems.receiptUrl })
      .from(budgetItems)
      .where(and(eq(budgetItems.eventId, eventId), isNotNull(budgetItems.receiptUrl))),
    db
      .select({ name: payments.description, url: payments.receiptUrl })
      .from(payments)
      .where(and(eq(payments.eventId, eventId), isNotNull(payments.receiptUrl))),
  ]);
  return Response.json({
    documents: [
      ...contracts.map((c) => ({ ...c, name: 'Contract · ' + c.name })),
      ...[...receipts, ...transactions].map((r) => ({
        ...r,
        name: 'Receipt · ' + (r.name || 'Payment'),
      })),
    ].filter((d) => d.url?.startsWith('https://')),
  });
}
