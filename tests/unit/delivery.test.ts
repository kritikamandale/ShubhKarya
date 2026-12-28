import * as mail from '@/lib/resend/client';
import * as transactional from '@/lib/resend/transactional';
import { generateOTP, sendPhoneOTP, sendWhatsAppOTP } from '@/lib/twilio/client';
import { getRazorpay } from '@/lib/razorpay/client';
import { getPinecone } from '@/lib/pinecone/client';
import { cookies } from 'next/headers';
import * as session from '@/lib/auth/session';

const mockSend = jest.fn();
const mockSMS = jest.fn();
jest.mock('resend', () => ({ Resend: jest.fn(() => ({ emails: { send: mockSend } })) }));
jest.mock('twilio', () => jest.fn(() => ({ messages: { create: mockSMS } })));
jest.mock('next/headers', () => ({ cookies: jest.fn() }));
const original = { ...process.env };
afterEach(() => {
  process.env = { ...original };
});

test('account links go to the intended routes and delivery errors propagate', async () => {
  process.env.RESEND_API_KEY = 'test';
  process.env.NEXT_PUBLIC_APP_URL = 'https://example.test';
  mockSend.mockResolvedValue({ error: null });
  const to = 'recipient@example.test';
  await mail.sendVerificationEmail(to, 'Name', 'verify');
  await mail.sendPasswordResetEmail(to, 'Name', 'reset');
  await mail.sendWelcomeEmail(to, 'Name');
  await mail.sendPass(to, 'code');
  expect(mockSend.mock.calls[0][0].html).toContain('/api/auth/verify-email?token=verify');
  expect(mockSend.mock.calls[1][0].html).toContain('/reset-password?token=reset');
  expect(mockSend.mock.calls[2][0].html).toContain('/host/dashboard');
  expect(mockSend.mock.calls[3][0].text).toContain('/track-event#code');
  mockSend.mockResolvedValue({ error: { message: 'refused' } });
  await expect(mail.sendPasswordResetEmail(to, 'Name', 'reset')).rejects.toThrow();
  await expect(mail.sendVerificationEmail(to, 'Name', 'verify')).rejects.toThrow();
});
test('transactional messages retain the recipient and booking or event context', async () => {
  process.env.RESEND_API_KEY = 'test';
  const params = {
    to: 'recipient@example.test',
    vendorName: 'Studio',
    hostName: 'Host',
    guestName: 'Guest',
    bookingRef: 'B-123',
    paymentId: 'payment',
    serviceDate: '2031-01-01',
    amount: 900,
    eventTitle: 'Birthday',
    eventDate: '2031-01-01',
    rsvpUrl: 'https://example.test/invite',
    rsvpStatus: 'confirmed' as const,
    businessName: 'Studio',
    profileUrl: 'https://example.test/vendors/studio',
  };
  await transactional.sendBookingConfirmationEmail(params);
  await transactional.sendPaymentReceiptEmail(params);
  await transactional.sendEventReminderEmail(params);
  await transactional.sendRSVPConfirmationEmail(params);
  await transactional.sendVendorWelcomeEmail(params);
  expect(mockSend).toHaveBeenCalledTimes(5);
  for (const [message] of mockSend.mock.calls)
    expect(message).toMatchObject({
      to: params.to,
      subject: expect.stringContaining('ShubhKarya'),
      html: expect.any(String),
    });
  delete process.env.RESEND_API_KEY;
  await expect(transactional.sendVendorWelcomeEmail(params)).rejects.toThrow();
});
test('SMS respects sender configuration and WhatsApp addressing', async () => {
  delete process.env.TWILIO_ACCOUNT_SID;
  const otp = generateOTP();
  expect(otp).toMatch(/^\d{6}$/);
  await sendPhoneOTP('+910000000000', otp);
  expect(mockSMS).not.toHaveBeenCalled();
  process.env.TWILIO_ACCOUNT_SID = 'ACtest';
  process.env.TWILIO_AUTH_TOKEN = 'test';
  process.env.TWILIO_PHONE_FROM = '+910000000001';
  await sendPhoneOTP('+910000000000', otp);
  await sendWhatsAppOTP('+910000000000', otp);
  expect(mockSMS.mock.calls[0][0].body).toContain(otp);
  expect(mockSMS.mock.calls[1][0].to).toBe('whatsapp:+910000000000');
});
test('payment and vector clients reject missing keys before network access', () => {
  delete process.env.RAZORPAY_KEY_ID;
  delete process.env.PINECONE_API_KEY;
  expect(() => getRazorpay()).toThrow(/RAZORPAY/);
  expect(() => getPinecone()).toThrow(/PINECONE/);
});
test('account cookies are HttpOnly except the CSRF cookie and logout clears all three', async () => {
  const jar = {
    set: jest.fn(),
    delete: jest.fn(),
    get: jest.fn((name: string) => ({ value: name })),
  };
  jest.mocked(cookies).mockResolvedValue(jar as unknown as Awaited<ReturnType<typeof cookies>>);
  await session.setSessionCookies('access', 'refresh');
  await session.setCSRFCookie('csrf');
  expect(jar.set.mock.calls.map(([, , o]) => [o.httpOnly, o.sameSite, o.path, o.maxAge])).toEqual([
    [true, 'strict', '/', 900],
    [true, 'strict', '/', 604800],
    [false, 'strict', '/', 900],
  ]);
  expect(await session.getAccessToken()).toBe('milap_session');
  expect(await session.getRawRefreshToken()).toBe('milap_refresh');
  await session.clearSessionCookies();
  expect(jar.delete.mock.calls.flat()).toEqual(['milap_session', 'milap_refresh', 'milap_csrf']);
  expect(await session.resolveSession()).toBeNull();
  expect(await session.resolveSession('invalid', 'invalid')).toBeNull();
  expect(await session.refreshSession('invalid')).toBeNull();
});
