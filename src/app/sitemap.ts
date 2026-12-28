import type { MetadataRoute } from 'next';
import { indexable, origin, paths } from '@/lib/seo';
import { db, vendors } from '@/lib/db';
import { and, eq, isNull } from 'drizzle-orm';
export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!indexable) return [];
  const rows = await db
    .select({ slug: vendors.slug })
    .from(vendors)
    .where(and(eq(vendors.isActive, true), isNull(vendors.deletedAt)));
  return [...paths, ...rows.map((v) => '/vendors/' + encodeURIComponent(v.slug))].map((path) => ({
    url: origin + path,
  }));
}
