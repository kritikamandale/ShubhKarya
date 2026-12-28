import { existsSync } from 'node:fs';
import { randomBytes, randomUUID } from 'node:crypto';
import { occasions } from '@/lib/constants/occasions';
import { EVENT_TYPES, EVENT_TYPE_TEMPLATES } from '@/lib/constants/eventTypes';
import { ALL_CITIES, CITY_STATE_MAP } from '@/lib/constants/indianCities';
import { DISCOVERY_CATEGORIES } from '@/lib/constants/vendorCategories';
import { fadeInUp } from '@/lib/animations';
import * as fmt from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';
import { decrypt, encrypt, isEncrypted } from '@/lib/utils/encryption';
import {
  logAudit,
  logAuthEvent,
  logPaymentEvent,
  logger,
  maskPII,
  maskPhone,
  maskEmail,
} from '@/lib/logger';
import { EventCreateSchema } from '@/lib/validators/event.schema';
import { VendorCreateSchema } from '@/lib/validators/vendor.schema';
import { CreateOrderSchema } from '@/lib/validators/payment.schema';
import { GuestCreateSchema } from '@/lib/validators/guest.schema';
import {
  RegisterSchema,
  ChangePasswordSchema,
  ForgotPasswordSchema,
  LoginSchema,
} from '@/lib/validators/auth.schema';
import { getStatusColor, getStatusLabel } from '@/lib/events/stateMachine';
import { returnPath } from '@/lib/auth/client';
import { clientIP } from '@/lib/auth/request';
import { authConfigured, unavailable } from '@/lib/auth/readiness';
import { pageMetadata, paths } from '@/lib/seo';
import { memoriesFolder, vendorFolder, cloudinary, thumbnailUrl } from '@/lib/cloudinary/config';
import { assertCloudinaryUrl, isCloudinaryUrl, validateExternalUrl } from '@/lib/utils/ssrf';
import {
  requireRole,
  requireSuperAdmin,
  ForbiddenError,
  NotFoundError,
  ownershipErrorResponse,
} from '@/lib/utils/ownership';
import {
  cacheGet,
  cacheSet,
  cacheDel,
  vendorCacheKey,
  invalidateVendorListings,
} from '@/lib/redis/client';
import { rateLimiter } from '@/lib/utils/rateLimit';
import { NextRequest } from 'next/server';

jest.mock('pino', () =>
  Object.assign(
    jest.fn(() => ({ info: jest.fn() })),
    { stdSerializers: { err: jest.fn() } }
  )
);
jest.mock('dns/promises', () => ({ lookup: jest.fn(async () => ({ address: '127.0.0.1' })) }));
const original = { ...process.env };
afterEach(() => {
  process.env = { ...original };
});

test('occasion and marketplace images exist and event choices are accepted by the API', () => {
  for (const o of occasions) {
    expect(existsSync('public' + o.photo)).toBe(true);
    expect(o.alt).toBeTruthy();
  }
  for (const o of DISCOVERY_CATEGORIES) expect(existsSync('public' + o.image)).toBe(true);
  for (const type of [...EVENT_TYPES.map((e) => e.value), ...occasions.map((o) => o.type)]) {
    expect(
      EventCreateSchema.safeParse({ eventType: type, title: 'New event', eventDate: '2032-05-01' })
        .success
    ).toBe(true);
  }
  expect(EVENT_TYPE_TEMPLATES.wedding.defaultChecklist.length).toBeGreaterThan(0);
  expect(ALL_CITIES).toContain('Jaipur');
  expect(CITY_STATE_MAP.Jaipur).toBe('Rajasthan');
  expect(getStatusLabel('draft')).toBeTruthy();
  expect(getStatusColor('published')).toBeTruthy();
  expect(fadeInUp.visible).toMatchObject({ opacity: 1, y: 0 });
  expect(cn('p-2', false, 'p-4')).toBe('p-4');
});
test('reject invalid dates, invalid vendor phones and untrusted order amounts', () => {
  expect(
    EventCreateSchema.safeParse({ title: 'Example', eventDate: '2031-02-29', eventType: 'wedding' })
      .success
  ).toBe(false);
  const profile = {
    businessName: 'Studio',
    category: 'photography',
    city: 'Jaipur',
    state: 'Rajasthan',
    phone: '9876543210',
  };
  expect(VendorCreateSchema.safeParse(profile).success).toBe(true);
  expect(VendorCreateSchema.safeParse({ ...profile, phone: '0' }).success).toBe(false);
  const bookingId = randomUUID();
  expect(CreateOrderSchema.parse({ bookingId, amount: 1 })).toEqual({ bookingId });
  expect(GuestCreateSchema.parse({ fullName: 'Guest' })).toMatchObject({
    side: 'neutral',
    plusOne: false,
    isVip: false,
  });
});
test('account schemas agree on email and reject elevated roles or reused passwords', () => {
  const data = {
    fullName: 'Local Host',
    phone: '9876543210',
    terms: true,
    role: 'host',
    password: 'Example#123',
    email: '  TEST@Example.test ',
  };
  for (const schema of [RegisterSchema, LoginSchema, ForgotPasswordSchema])
    expect(schema.parse(data).email).toBe('test@example.test');
  expect(RegisterSchema.safeParse({ ...data, role: 'super_admin' }).success).toBe(false);
  expect(
    ChangePasswordSchema.safeParse({ currentPassword: data.password, newPassword: data.password })
      .success
  ).toBe(false);
  expect(
    RegisterSchema.safeParse({ ...data, password: data.password + 'अ'.repeat(30) }).success
  ).toBe(false);
});
test('return URLs stay inside the appropriate workspace', () => {
  expect(returnPath('/host/events?q=a#b', 'host')).toBe('/host/events?q=a#b');
  expect(returnPath('/admin/dashboard', 'super_admin')).toBe('/admin/dashboard');
  for (const path of [
    null,
    '//other.test',
    '/host/../admin/dashboard',
    '/vendor/settings',
    'https://other.test',
  ])
    expect(returnPath(path, 'host')).toBe('');
  expect(
    clientIP(
      new Request('https://example.test', { headers: { 'x-forwarded-for': '127.0.0.1, proxy' } })
    )
  ).toBe('127.0.0.1');
  expect(clientIP(new Request('https://example.test'))).toBeUndefined();
});
test('unconfigured accounts fail safely and roles are enforced', () => {
  expect(authConfigured()).toBe(true);
  process.env.JWT_REFRESH_SECRET = process.env.JWT_SECRET;
  expect(authConfigured()).toBe(false);
  expect(unavailable().status).toBe(503);
  expect(() => requireSuperAdmin('host')).toThrow(ForbiddenError);
  expect(() => requireSuperAdmin('super_admin')).not.toThrow();
  expect(() => requireRole('vendor', 'host')).toThrow(ForbiddenError);
  expect(ownershipErrorResponse(new NotFoundError()).status).toBe(404);
  expect(ownershipErrorResponse(new ForbiddenError()).status).toBe(403);
  expect(() => ownershipErrorResponse(new Error('unexpected'))).toThrow('unexpected');
});
test('display values preserve local conventions and avoid accidental truncation', () => {
  expect(fmt.formatDate('2032-05-24')).toBe('24 May 2032');
  expect(fmt.formatDateTime(new Date(2032, 4, 24, 13))).toContain('01:00 PM');
  expect(fmt.formatRelative('2001-01-01')).toContain('ago');
  expect(fmt.formatCurrency(123456)).toContain('1,23,456');
  expect(fmt.formatCompact(20)).toBe('20');
  expect(fmt.formatPhone('9876543210')).toBe('+91 98765 43210');
  expect(fmt.formatPhone('unknown')).toBe('unknown');
  expect(fmt.capitalize('HOST')).toBe('Host');
  expect(fmt.truncate('short', 6)).toBe('short');
  expect(fmt.truncate('long text', 6)).toBe('lon...');
});
test('protect stored values and mask contact details in audit objects', () => {
  process.env.ENCRYPTION_KEY = randomBytes(32).toString('hex');
  const value = encrypt('private');
  expect(isEncrypted(value)).toBe(true);
  expect(decrypt(value)).toBe('private');
  expect(isEncrypted('private')).toBe(false);
  expect(() => decrypt('invalid')).toThrow();
  delete process.env.ENCRYPTION_KEY;
  expect(() => encrypt('private')).toThrow();
  logAudit({
    userId: 'user',
    action: 'update',
    resourceType: 'account',
    success: true,
    metadata: { password: 'private' },
  });
  logAuthEvent('login', 'user', '127.0.0.1', true, { token: 'private' });
  logPaymentEvent('captured', 'order', 100, 'user', true);
  expect(logger.info).toHaveBeenCalledTimes(3);
  expect(JSON.stringify(jest.mocked(logger.info).mock.calls)).not.toContain('private');
  expect(maskEmail('invalid')).toBe('***@***');
  expect(maskPhone('123')).toBe('***');
  expect(
    maskPII({
      id: 1,
      account: { password: 'private', email: 'host@example.test', phone: '9876543210' },
    })
  ).toEqual({
    id: 1,
    account: { password: '[REDACTED]', email: 'h***t@example.test', phone: '+91****3210' },
  });
});
test('image delivery and upload paths are scoped to the expected resource', async () => {
  expect(memoriesFolder('e')).toBe('milap/events/e');
  expect(vendorFolder('v')).toBe('milap/vendors/v');
  cloudinary.config({ cloud_name: 'test' });
  expect(thumbnailUrl('gallery/item')).toContain('w_300');
  expect(isCloudinaryUrl('invalid')).toBe(false);
  expect(() => assertCloudinaryUrl('https://example.test')).toThrow();
  expect(() => assertCloudinaryUrl('https://res.cloudinary.com/test')).not.toThrow();
  for (const url of [
    'invalid',
    'http://example.test',
    'https://example.test',
    'https://res.cloudinary.com/test',
  ])
    await expect(validateExternalUrl(url)).rejects.toThrow();
});
test('public route metadata specifies social cards without indexing private areas', () => {
  expect(paths).not.toContain('/host/dashboard');
  const meta = pageMetadata('/about', 'About', 'Our story');
  expect(meta.twitter).toMatchObject({ card: 'summary_large_image', description: 'Our story' });
  expect(meta.openGraph).toMatchObject({ siteName: 'ShubhKarya', type: 'website' });
});
test('cache keys distinguish filters and rate limiting continues without Redis', async () => {
  delete process.env.REDIS_URL;
  expect(vendorCacheKey({ city: 'A', limit: 5 })).toBe(vendorCacheKey({ limit: 5, city: 'A' }));
  expect(vendorCacheKey({ city: 'A&limit=5' })).not.toBe(vendorCacheKey({ city: 'A', limit: 5 }));
  await cacheSet('example', 1);
  expect(await cacheGet('example')).toBeNull();
  await cacheDel();
  await invalidateVendorListings();
  const req = new NextRequest('http://localhost/api/auth/login');
  const cfg = { max: 1, windowMs: 10000 };
  expect(await rateLimiter('login', req, cfg)).toBeNull();
  expect((await rateLimiter('login', req, cfg))?.status).toBe(429);
});
