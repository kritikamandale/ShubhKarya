import { requestNotificationPermission, onForegroundMessage } from '@/lib/firebase/client';

jest.mock('firebase/app', () => ({ getApps: () => [], initializeApp: () => ({}) }));
jest.mock('firebase/messaging', () => ({
  getMessaging: () => ({}),
  getToken: async () => 'test-device',
  onMessage: () => jest.fn(),
}));

test('push registration uses the token field accepted by the route and checks its response', async () => {
  expect(await requestNotificationPermission()).toBeNull();
  expect(onForegroundMessage(() => {})).toBeNull();
  const send = jest
    .spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(new Response(null, { status: 400 }))
    .mockResolvedValueOnce(new Response(null, { status: 200 }));
  const permission = { requestPermission: async () => 'granted' };
  Object.defineProperty(globalThis, 'window', {
    value: { Notification: permission },
    configurable: true,
  });
  Object.defineProperty(globalThis, 'Notification', { value: permission, configurable: true });
  try {
    expect(await requestNotificationPermission()).toBeNull();
    expect(await requestNotificationPermission()).toBe('test-device');
    expect(send).toHaveBeenCalledWith(
      '/api/notifications/token',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ token: 'test-device' }),
      })
    );
    expect(typeof onForegroundMessage(() => {})).toBe('function');
  } finally {
    Reflect.deleteProperty(globalThis, 'window');
    Reflect.deleteProperty(globalThis, 'Notification');
    send.mockRestore();
  }
});
