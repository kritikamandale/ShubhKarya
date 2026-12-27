import { db, vendors, vendorReviews, users, userSessions } from '@/lib/db';
import { eq, ne, and, isNull, sql } from 'drizzle-orm';
import { z } from 'zod';
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ resource: string; id: string }> }
) {
  if (req.headers.get('x-user-role') !== 'super_admin')
    return Response.json({ error: 'Forbidden' }, { status: 403 });
  const { resource, id } = await params;
  const data = await req.json().catch(() => null);
  if (!z.uuid().safeParse(id).success)
    return Response.json({ error: 'Invalid ID' }, { status: 400 });
  if (resource === 'users' && typeof data?.isActive === 'boolean') {
    const changed = await db.transaction(async (tx) => {
      const rows = await tx
        .update(users)
        .set({ isActive: data.isActive, updatedAt: new Date() })
        .where(and(eq(users.id, id), ne(users.role, 'super_admin'), isNull(users.deletedAt)))
        .returning({ id: users.id });
      if (rows.length && !data.isActive)
        await tx.update(userSessions).set({ isValid: false }).where(eq(userSessions.userId, id));
      return rows.length;
    });
    return Response.json({ updated: changed }, { status: changed ? 200 : 404 });
  }
  if (resource === 'vendors' && ['verified', 'rejected'].includes(data?.isVerified)) {
    const rows = await db
      .update(vendors)
      .set({ isVerified: data.isVerified })
      .where(eq(vendors.id, id))
      .returning({ id: vendors.id });
    return Response.json({ updated: rows.length }, { status: rows.length ? 200 : 404 });
  }
  if (resource === 'reviews' && typeof data?.isPublished === 'boolean') {
    const rows = await db.transaction(async (tx) => {
      const changed = await tx
        .update(vendorReviews)
        .set({ isPublished: data.isPublished })
        .where(eq(vendorReviews.id, id))
        .returning({ vendorId: vendorReviews.vendorId });
      if (changed.length)
        await tx.execute(
          sql`update vendors set (average_rating,total_reviews)=(select coalesce(avg(rating),0),count(*) from vendor_reviews where vendor_id=${changed[0].vendorId} and is_published) where id=${changed[0].vendorId}`
        );
      return changed;
    });
    return Response.json({ updated: rows.length }, { status: rows.length ? 200 : 404 });
  }
  return Response.json({ error: 'Invalid change' }, { status: 400 });
}
