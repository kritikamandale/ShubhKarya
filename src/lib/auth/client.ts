import type { User } from '@/types/auth.types';
export async function submitAccount(action: 'login' | 'register', data: unknown) {
  const response = await fetch('/api/auth/' + action, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.success)
    throw new Error(result?.error || 'Unable to complete your request. Please try again.');
  return result as { user?: User; csrfToken?: string };
}
export function returnPath(value: string | null, role?: string) {
  if (!value || !value.startsWith('/') || value.startsWith('//')) return '';
  const url = new URL(value, 'https://local.invalid');
  const prefix = role === 'super_admin' ? 'admin' : role;
  return url.origin === 'https://local.invalid' &&
    (prefix ? url.pathname.startsWith('/' + prefix + '/') : /^\/(host|vendor)\//.test(url.pathname))
    ? url.pathname + url.search + url.hash
    : '';
}
