import { headers } from 'next/headers';
import { db, payments, bookings, vendors } from '@/lib/db';
import { and, eq, desc, or, isNull } from 'drizzle-orm';
export default async function Earnings() {
  const h = await headers();
  const user = h.get('x-user-id');
  if (!user || h.get('x-user-role') !== 'vendor') return <p>Vendor account required.</p>;
  const rows = await db
    .select({ amount: payments.amount, date: payments.createdAt })
    .from(payments)
    .leftJoin(bookings, eq(bookings.id, payments.bookingId))
    .leftJoin(vendors, eq(vendors.id, bookings.vendorId))
    .where(
      and(
        or(eq(payments.payeeId, user), and(isNull(payments.payeeId), eq(vendors.userId, user))),
        eq(payments.status, 'completed')
      )
    )
    .orderBy(desc(payments.createdAt));
  const sums: Record<string, number> = {};
  for (const r of rows) {
    const month = r.date.toISOString().slice(0, 7);
    sums[month] = (sums[month] || 0) + Number(r.amount);
  }
  return (
    <section className="sk-panel">
      <p className="eyebrow">Completed payments</p>
      <h2>₹{rows.reduce((n, r) => n + Number(r.amount), 0).toLocaleString('en-IN')}</h2>
      {!rows.length
        ? 'No completed payments recorded.'
        : Object.entries(sums).map(([m, n]) => (
            <p key={m}>
              {m} · ₹{n.toLocaleString('en-IN')}
            </p>
          ))}
    </section>
  );
}
