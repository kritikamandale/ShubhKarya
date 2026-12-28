import { occasions } from '@/lib/constants/occasions';
import { type NextRequest } from 'next/server';
import { db, vendors, vendorCategoryEnum } from '@/lib/db';
import { sql, and, gte, lte, ilike, or, desc, asc, eq, isNull, count } from 'drizzle-orm';
import { cacheGet, cacheSet, vendorCacheKey } from '@/lib/redis/client';

const PAGE_SIZE = 20;
const CACHE_TTL = 300; // 5 minutes

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  const category = searchParams.get('category') ?? undefined;
  if (category && !vendorCategoryEnum.enumValues.some((v) => v === category))
    return Response.json({ error: 'Unknown category' }, { status: 400 });
  const city = searchParams.get('city') ?? undefined;
  const minPrice = searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined;
  const maxPrice = searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined;
  const minRating = searchParams.get('minRating')
    ? Number(searchParams.get('minRating'))
    : undefined;
  const search = searchParams.get('search') ?? undefined;
  const verified = searchParams.get('verified') === 'true';
  const cursor = searchParams.get('cursor') ?? undefined;
  const limit = Math.min(Number(searchParams.get('limit') ?? PAGE_SIZE), 50);
  if (
    !Number.isInteger(limit) ||
    limit < 1 ||
    [minPrice, maxPrice, minRating].some(
      (n) => n !== undefined && (!Number.isFinite(n) || n < 0)
    ) ||
    (minRating ?? 0) > 5 ||
    (minPrice ?? 0) > (maxPrice ?? Infinity)
  )
    return Response.json({ error: 'Invalid vendor filters' }, { status: 400 });
  const sortBy = searchParams.get('sortBy') ?? 'relevance';

  const date = searchParams.get('date');
  if (
    date &&
    (!/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !Number.isFinite(Date.parse(date)) ||
      new Date(date).toISOString().slice(0, 10) !== date)
  )
    return Response.json({ error: 'Invalid date' }, { status: 400 });
  const occasion = occasions.find((o) => o.key === searchParams.get('occasion'))?.type;
  const queryParams = {
    date,
    occasion,
    category,
    city,
    minPrice,
    maxPrice,
    minRating,
    search,
    verified,
    cursor,
    limit,
    sortBy,
  };
  const generation = date ? null : await cacheGet<number>('vendor-list-version');
  const cacheKey = vendorCacheKey({ ...queryParams, generation });

  const cached = date ? null : await cacheGet(cacheKey);
  if (cached && !date) {
    return Response.json(cached, {
      headers: { 'X-Cache': 'HIT', 'Cache-Control': date ? 'no-store' : 'public, s-maxage=60' },
    });
  }

  const baseConditions = [eq(vendors.isActive, true), isNull(vendors.deletedAt)];

  if (date && /^\d{4}-\d{2}-\d{2}$/.test(date))
    baseConditions.push(
      sql`not (coalesce(${vendors.metadata}->'blockedDates','[]'::jsonb) ? ${date}) and not exists(select 1 from bookings b where b.vendor_id=${vendors.id} and b.service_date=${date} and b.status in ('confirmed','in_progress'))`
    );
  if (occasion) baseConditions.push(sql`(${vendors.metadata}->'eventTypes') ? ${occasion}`);
  if (category) baseConditions.push(eq(vendors.category, category as never));
  if (city) baseConditions.push(ilike(vendors.city, `%${city}%`));
  if (minPrice) baseConditions.push(gte(vendors.priceStartingFrom, String(minPrice)));
  if (maxPrice !== undefined) baseConditions.push(lte(vendors.priceStartingFrom, String(maxPrice)));
  if (minRating) baseConditions.push(gte(vendors.averageRating, String(minRating)));
  if (verified) baseConditions.push(eq(vendors.isVerified, 'verified'));

  if (search) {
    baseConditions.push(
      or(
        sql`${vendors.businessName} ILIKE ${'%' + search + '%'}`,
        sql`${vendors.description} ILIKE ${'%' + search + '%'}`,
        sql`${vendors.tagline} ILIKE ${'%' + search + '%'}`
      )!
    );
  }

  const conditions = [...baseConditions];

  // Keep the existing opaque date|id cursor, but use the requested sort and a unique tie-breaker.
  const price = sql`coalesce(price_starting_from, 'Infinity'::numeric)`;
  const rank =
    sortBy === 'priceAsc' || sortBy === 'priceDesc'
      ? [price]
      : sortBy === 'reviews'
        ? [sql`total_reviews`]
        : sortBy === 'rating'
          ? [sql`average_rating`, sql`total_reviews`]
          : [sql`is_featured`, sql`average_rating`, sql`total_reviews`];
  const keys = [...rank, sql`created_at`, sql`id`];
  const columns = sql.join(keys, sql`, `);
  const ascending = sortBy === 'priceAsc';
  const orderClause = keys.map((column) => (ascending ? asc(column) : desc(column)));
  if (cursor) {
    try {
      const [cursorDate, cursorId] = Buffer.from(cursor, 'base64url').toString().split('|');
      if (
        !cursorDate ||
        new Date(cursorDate).toISOString() !== cursorDate ||
        !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(cursorId)
      )
        throw new Error('Invalid cursor');
      conditions.push(
        sql`(${columns}) ${ascending ? sql`>` : sql`<`} (select ${columns} from vendors where id = ${cursorId}::uuid)`
      );
    } catch {
      return Response.json({ error: 'Invalid cursor' }, { status: 400 });
    }
  }

  const where = and(...conditions);

  try {
    const rows = await db
      .select({
        id: vendors.id,
        slug: vendors.slug,
        businessName: vendors.businessName,
        tagline: vendors.tagline,
        descriptionExcerpt: sql<string | null>`left(${vendors.description}, 180)`,
        category: vendors.category,
        logoUrl: vendors.logoUrl,
        coverImageUrl: vendors.coverImageUrl,
        galleryPreview: sql<string[]>`coalesce(${vendors.metadata}->'gallery', '[]'::jsonb)`,
        city: vendors.city,
        state: vendors.state,
        priceStartingFrom: vendors.priceStartingFrom,
        pricePerUnit: vendors.pricePerUnit,
        currency: vendors.currency,
        averageRating: vendors.averageRating,
        totalReviews: vendors.totalReviews,
        isVerified: vendors.isVerified,
        isFeatured: vendors.isFeatured,
        responseTimeHours: vendors.responseTimeHours,
        yearsExperience: vendors.yearsExperience,
        totalEventsDone: vendors.totalEventsDone,
        createdAt: vendors.createdAt,
      })
      .from(vendors)
      .where(where)
      .orderBy(...orderClause)
      .limit(limit + 1);

    const hasMore = rows.length > limit;
    const items = (hasMore ? rows.slice(0, limit) : rows).map((row) => ({
      ...row,
      galleryPreview: Array.isArray(row.galleryPreview)
        ? row.galleryPreview.filter((u): u is string => typeof u === 'string').slice(0, 4)
        : [],
    }));

    const nextCursor = hasMore
      ? Buffer.from(`${items.at(-1)!.createdAt.toISOString()}|${items.at(-1)!.id}`).toString(
          'base64url'
        )
      : null;

    const [{ total }] = await db
      .select({ total: count() })
      .from(vendors)
      .where(and(...baseConditions));

    const payload = { items, total, nextCursor, hasMore };
    if (!date) await cacheSet(cacheKey, payload, CACHE_TTL);

    return Response.json(payload, {
      headers: { 'X-Cache': 'MISS', 'Cache-Control': date ? 'no-store' : 'public, s-maxage=60' },
    });
  } catch (err) {
    console.error('[GET /api/vendors] Database error:', err instanceof Error ? err.message : err);
    return Response.json(
      {
        error: 'Vendor listings are temporarily unavailable. Please try again shortly.',
        code: 'SERVICE_UNAVAILABLE',
      },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
