import { isIP } from 'node:net';
export function clientIP(request: Request) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? '';
  return isIP(ip) ? ip : undefined;
}
