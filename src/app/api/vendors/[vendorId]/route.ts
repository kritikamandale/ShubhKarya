import { type NextRequest } from 'next/server';
import { eq } from 'drizzle-orm';
import { db, vendors } from '@/lib/db';
import { publicVendor } from '@/lib/db/publicVendor';
import { invalidateVendorListings } from '@/lib/redis/client';
import { upsertVendorEmbedding } from '@/lib/pinecone/embeddings';
import { cookies } from 'next/headers';
import { verifyAccessToken } from '@/lib/auth/jwt';
import type { Vendor } from '@/types/vendor.types';

async function getAuthUser() {
  const jar = await cookies();
  const token = jar.get('milap_session')?.value;
  if (!token) return null;
  try { return await verifyAccessToken(token); } catch { return null; }
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ vendorId: string }> },
) {
  const { vendorId } = await params;

  try {
    const profile = await publicVendor(vendorId);
    return profile ? Response.json(profile) : Response.json({error:'Vendor not found'}, {status:404});
  } catch (err) {
    console.error('[GET /api/vendors/[vendorId]] Database error:', err instanceof Error ? err.message : err);
    return Response.json(
      { error: 'Vendor details are temporarily unavailable.', code: 'SERVICE_UNAVAILABLE' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ vendorId: string }> },
) {
  const { vendorId } = await params;
  const user = await getAuthUser();
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  const [existing] = await db
    .select({ id: vendors.id, userId: vendors.userId })
    .from(vendors)
    .where(eq(vendors.id, vendorId));

  if (!existing) return Response.json({ error: 'Not found' }, { status: 404 });
  if (existing.userId !== user.sub && user.role !== 'super_admin') {
    return Response.json({ error: 'Forbidden' }, { status: 403 });
  }

  const input=await req.json()
  const fields=['businessName','category','description','tagline','logoUrl','coverImageUrl','city','state','phone','whatsapp','email','websiteUrl','instagramUrl','priceStartingFrom','priceRangeMax','pricePerUnit','yearsExperience','packages','faq','metadata','advanceRequiredPercent']
  const body=Object.fromEntries(fields.filter(k=>Object.hasOwn(input,k)).map(k=>[k,input[k]]))
  if(!Object.keys(body).length)return Response.json({error:'No editable fields'},{status:400})

  const [updated] = await db
    .update(vendors)
    .set({ ...body, updatedAt: new Date() })
    .where(eq(vendors.id, vendorId))
    .returning();

  await invalidateVendorListings();

  if (updated) {
    upsertVendorEmbedding(updated as unknown as Vendor).catch(() => null);
  }

  return Response.json({ vendor: updated });
}
