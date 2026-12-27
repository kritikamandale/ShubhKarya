import { db, events, users, vendors, guests, vendorReviews, bookings } from '@/lib/db';
import { and, desc, eq, ilike, isNull, or, sql, count } from 'drizzle-orm';
import { NextRequest } from 'next/server';
type Context = { params: Promise<{ resource: string }> };
export async function GET(req: NextRequest, { params }: Context) {
  if (req.headers.get('x-user-role') !== 'super_admin')
    return Response.json({ error: 'Forbidden' }, { status: 403 });
  const { resource } = await params;
  const p = req.nextUrl.searchParams;
  const page = Math.max(1, Number.parseInt(p.get('page') || '1') || 1),
    limit = Math.min(200, Math.max(1, Number.parseInt(p.get('limit') || '20') || 20));
  const offset = (page - 1) * limit,
    pattern = '%' + (p.get('search') || '').slice(0, 128) + '%';
  const result = (rows: unknown[], total: number) =>
    Response.json({
      [resource]: rows,
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  if (resource === 'stats') {
    const [stats] = await db
      .select({
        totalUsers: sql<number>`(select count(*)::int from users where deleted_at is null)`,
        totalHosts: sql<number>`(select count(*)::int from users where role='host' and deleted_at is null)`,
        totalVendors: sql<number>`(select count(*)::int from vendors where deleted_at is null)`,
        totalGuests: sql<number>`(select count(*)::int from ${guests})`,
        newUsersThisMonth: sql<number>`(select count(*)::int from users where created_at>=date_trunc('month',now()) and deleted_at is null)`,
        newEventsThisMonth: sql<number>`count(*) filter(where created_at>=date_trunc('month',now()))::int`,
        activeEvents: sql<number>`count(*) filter(where status in ('published','ongoing'))::int`,
        totalEvents: count(),
        totalBudget: sql<number>`coalesce(sum(total_budget),0)::float8`,
        totalSpent: sql<number>`coalesce(sum(spent_budget),0)::float8`,
      })
      .from(events)
      .where(isNull(events.deletedAt));
    return Response.json({ stats });
  }
  if (resource === 'users') {
    const where = and(
      isNull(users.deletedAt),
      or(ilike(users.fullName, pattern), ilike(users.email, pattern)),
      p.get('role') ? sql`${users.role}::text=${p.get('role')}` : undefined
    );
    const { id, fullName, email, phone, role, isActive, isEmailVerified, createdAt, plan } = users;
    return result(
      await db
        .select({ id, fullName, email, phone, role, isActive, isEmailVerified, createdAt, plan })
        .from(users)
        .where(where)
        .orderBy(desc(createdAt))
        .limit(limit)
        .offset(offset),
      await db.$count(users, where)
    );
  }
  if (resource === 'events') {
    const {
      id,
      title,
      eventType,
      status,
      eventDate,
      expectedGuests,
      totalBudget,
      createdAt,
      passCode,
    } = events;
    const where = and(
      isNull(events.deletedAt),
      or(ilike(title, pattern), ilike(passCode, pattern)),
      p.get('status') ? sql`${status}::text=${p.get('status')}` : undefined
    );
    return result(
      await db
        .select({
          id,
          title,
          eventType,
          status,
          eventDate,
          expectedGuests,
          totalBudget,
          createdAt,
          passCode,
        })
        .from(events)
        .where(where)
        .orderBy(desc(createdAt))
        .limit(limit)
        .offset(offset),
      await db.$count(events, where)
    );
  }
  if (resource === 'vendors') {
    const {
      id,
      businessName,
      category,
      city,
      state,
      phone,
      email,
      averageRating,
      totalReviews,
      isVerified,
      isActive,
      createdAt,
      userId,
    } = vendors;
    const where = and(
      isNull(vendors.deletedAt),
      ilike(businessName, pattern),
      p.get('isVerified') ? sql`${isVerified}::text=${p.get('isVerified')}` : undefined
    );
    return result(
      await db
        .select({
          id,
          businessName,
          category,
          city,
          state,
          phone,
          email,
          averageRating,
          totalReviews,
          isVerified,
          isActive,
          createdAt,
          userId,
        })
        .from(vendors)
        .where(where)
        .orderBy(desc(createdAt))
        .limit(limit)
        .offset(offset),
      await db.$count(vendors, where)
    );
  }
  if (resource === 'monitor') {
    const reviews = await db
      .select({
        id: vendorReviews.id,
        reviewText: vendorReviews.reviewText,
        rating: vendorReviews.rating,
        isPublished: vendorReviews.isPublished,
      })
      .from(vendorReviews)
      .orderBy(desc(vendorReviews.createdAt))
      .limit(30);
    const recent = await db
      .select({
        id: bookings.id,
        status: bookings.status,
        serviceDate: bookings.serviceDate,
        passCode: events.passCode,
      })
      .from(bookings)
      .innerJoin(events, eq(events.id, bookings.eventId))
      .orderBy(desc(bookings.createdAt))
      .limit(30);
    return Response.json({ reviews, recent });
  }
  return Response.json({ error: 'Not found' }, { status: 404 });
}
