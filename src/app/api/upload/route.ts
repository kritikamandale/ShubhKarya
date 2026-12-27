import { z } from 'zod';
import { assertEventOwnership, assertVendorOwnership } from '@/lib/utils/ownership';
import { db, guests, events } from '@/lib/db';
import { eq, and, or, inArray, isNull } from 'drizzle-orm';
import { NextRequest, NextResponse } from 'next/server';
import { cloudinary, memoriesFolder } from '@/lib/cloudinary/config';

function getUser(req: NextRequest) {
  const id = req.headers.get('x-user-id');
  return id ? { id } : null;
}

async function ownsFolder(folder: string, id: string, role: string | null) {
  if (folder === 'event-covers' || folder === 'milap/users/' + id) return true;
  const match = /^milap\/(vendors|events)\/([a-f0-9-]+)(\/receipts)?$/.exec(folder);
  if (!match || !z.uuid().safeParse(match[2]).success) return false;
  try {
    if (match[1] === 'vendors') await assertVendorOwnership(match[2], id, role ?? undefined);
    else await assertEventOwnership(match[2], id, role ?? undefined);
    return true;
  } catch {
    return false;
  }
}
const configured = () =>
  Boolean(
    process.env.CLOUDINARY_API_SECRET &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_CLOUD_NAME
  );
const unavailable = () =>
  NextResponse.json({ error: 'Uploads are currently unavailable.' }, { status: 503 });

// POST /api/upload
// Accepts multipart/form-data with { file, folder } and uploads directly to Cloudinary.
// Returns { url } for use by the client.
export async function POST(req: NextRequest) {
  const user = getUser(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: 'Expected multipart/form-data' }, { status: 400 });
  }

  const file = formData.get('file');
  const folder = (formData.get('folder') as string | null) ?? 'event-covers';

  if (!file || !(file instanceof Blob)) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 });
  }

  if (
    typeof folder !== 'string' ||
    !(await ownsFolder(folder, user.id, req.headers.get('x-user-role')))
  ) {
    return NextResponse.json({ error: 'Invalid upload folder' }, { status: 400 });
  }

  // Enforce max 10 MB per upload
  if (file.size > 10 * 1024 * 1024) {
    return NextResponse.json({ error: 'File exceeds 10 MB limit' }, { status: 413 });
  }

  const mimeType = file.type;
  if (!['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'].includes(mimeType)) {
    return NextResponse.json({ error: 'Only image files are allowed' }, { status: 415 });
  }

  if (!configured()) return unavailable();
  const buffer = Buffer.from(await file.arrayBuffer());
  const dataUri = `data:${mimeType};base64,${buffer.toString('base64')}`;

  const result = await cloudinary.uploader.upload(dataUri, {
    folder,
    resource_type: 'image',
    transformation: [{ fetch_format: 'auto', quality: 'auto' }],
    tags: [`user:${user.id}`],
  });

  return NextResponse.json({ url: result.secure_url });
}

// GET /api/upload?eventId=xxx — returns a signed upload payload for direct browser-to-Cloudinary uploads
export async function GET(req: NextRequest) {
  const user = getUser(req);
  const eventId = req.nextUrl.searchParams.get('eventId');
  const invite = req.headers.get('x-invite-token');
  if (eventId && !z.uuid().safeParse(eventId).success)
    return NextResponse.json({ error: 'Invalid event' }, { status: 400 });
  if (invite && eventId) {
    const [allowed] = await db
      .select({ id: events.id })
      .from(events)
      .leftJoin(guests, and(eq(guests.eventId, events.id), eq(guests.inviteToken, invite)))
      .where(
        and(
          eq(events.id, eventId),
          isNull(events.deletedAt),
          or(
            eq(events.inviteToken, invite),
            inArray(guests.rsvpStatus, ['confirmed', 'checked_in'])
          )
        )
      )
      .limit(1);
    if (!allowed) return NextResponse.json({ error: 'Invalid invitation' }, { status: 403 });
  } else if (
    !user ||
    (eventId &&
      !(await ownsFolder(memoriesFolder(eventId), user.id, req.headers.get('x-user-role'))))
  ) {
    return NextResponse.json({ error: 'Upload unavailable' }, { status: user ? 403 : 401 });
  }
  if (!configured()) return unavailable();
  const folder = eventId ? memoriesFolder(eventId) : `milap/users/${user!.id}`;
  const timestamp = Math.round(Date.now() / 1000);

  const params: Record<string, unknown> = {
    folder,
    timestamp,
    transformation: 'f_auto,q_auto',
  };

  const signature = cloudinary.utils.api_sign_request(params, process.env.CLOUDINARY_API_SECRET!);

  return NextResponse.json({
    signature,
    timestamp,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    folder,
    uploadUrl: `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload`,
  });
}
