import { NextRequest, NextResponse } from 'next/server';
import { BASE_COOKIE, resolveSession } from '@/lib/auth/session';
const roles = { host: 'host', vendor: 'vendor', admin: 'super_admin' } as const;
const dashboards = {
  host: '/host/dashboard',
  vendor: '/vendor/dashboard',
  super_admin: '/admin/dashboard',
  guest: '/',
};

export async function proxy(request: NextRequest) {
  const { pathname: path, search } = request.nextUrl;
  const headers = new Headers(request.headers);
  for (const key of ['x-user-id', 'x-user-role', 'x-user-email']) headers.delete(key);
  const forward = () => NextResponse.next({ request: { headers } });
  const api = path.startsWith('/api/');
  if (path === '/api/payments/webhook' || path === '/api/track-event' || path === '/api/health')
    return forward();
  if (
    api &&
    !['GET', 'HEAD', 'OPTIONS'].includes(request.method) &&
    request.headers.get('sec-fetch-site') === 'cross-site'
  )
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  if (path === '/api/auth/refresh') return forward();
  const authPage = ['/login', '/register', '/forgot-password'].includes(path);
  const area = path.split('/')[1] as keyof typeof roles;
  const required = Object.hasOwn(roles, area) ? roles[area] : undefined;
  if (!api && !required && !authPage) return forward();
  let session;
  try {
    session = await resolveSession(
      request.cookies.get('milap_session')?.value,
      request.cookies.get('milap_refresh')?.value
    );
  } catch {
    console.error('Session lookup failed');
    return NextResponse.json(
      { error: 'Account services temporarily unavailable' },
      { status: 503 }
    );
  }
  const user = session?.user;
  if (!session || !user) {
    if (required) {
      const login = new URL('/login', request.url);
      login.searchParams.set('returnUrl', path + search);
      return NextResponse.redirect(login);
    }
    const publicVendor =
      request.method === 'GET' &&
      /^\/api\/vendors(?:\/(?!me$|create$)[^/]+(?:\/reviews)?)?$/.test(path);
    const publicApi =
      /^\/api\/(auth|invite|guest)\//.test(path) ||
      publicVendor ||
      (path === '/api/upload' && request.method === 'GET' && headers.has('x-invite-token'));
    if (api && !publicApi) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    request.cookies.delete('milap_session');
    headers.set('cookie', request.cookies.toString());
    return forward();
  }
  if (required && user.role !== required && user.role !== 'super_admin')
    return NextResponse.redirect(new URL('/', request.url));
  if (path.startsWith('/api/admin/') && user.role !== 'super_admin')
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  headers.set('x-user-id', user.sub);
  headers.set('x-user-role', user.role);
  headers.set('x-user-email', user.email);
  if (session.renewed) {
    request.cookies.set('milap_session', session.renewed);
    headers.set('cookie', request.cookies.toString());
  }
  const response = authPage
    ? NextResponse.redirect(new URL(dashboards[user.role], request.url))
    : forward();
  if (session.renewed)
    response.cookies.set('milap_session', session.renewed, {
      ...BASE_COOKIE,
      path: '/',
      maxAge: 900,
    });
  if (/^\/(admin|api\/(payments|ai))\//.test(path)) response.headers.set('x-audit-route', path);
  return response;
}
export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icons|images|sw.js|manifest.json).*)'],
};
