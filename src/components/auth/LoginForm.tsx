'use client';
import { SiteLink as Link } from '@/components/layout/SiteLink';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { submitAccount, returnPath } from '@/lib/auth/client';
import { LoginSchema } from '@/lib/validators/auth.schema';
import { EmailField, PasswordField, useReady } from './AccountFields';
export default function LoginForm() {
  const ready = useReady(),
    params = useSearchParams();
  const target = returnPath(params.get('returnUrl'));
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [signed, setSigned] = useState(false);
  const message = signed
    ? 'Signed in. Opening your workspace…'
    : params.get('registered') === 'true'
      ? 'Account created. Sign in to continue.'
      : params.get('verification') === 'success'
        ? 'Email verified. Sign in to continue.'
        : params.get('verification') === 'expired'
          ? 'This verification link has expired or was already used.'
          : '';
  return (
    <>
      <h1>Sign in</h1>
      <p>Welcome back to your celebration.</p>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const parsed = LoginSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
          if (!parsed.success) return setError(parsed.error.issues[0].message);
          setError('');
          setBusy(true);
          try {
            const { user } = await submitAccount('login', parsed.data);
            if (!user) throw new Error('Unable to open your workspace.');
            setSigned(true);
            const home = {
              super_admin: '/admin/dashboard',
              host: '/host/dashboard',
              vendor: '/vendor/dashboard',
              guest: '/',
            };
            location.replace(returnPath(target, user.role) || home[user.role]);
          } catch (err) {
            setBusy(false);
            setError(
              err instanceof TypeError
                ? 'Check your connection and try again.'
                : (err as Error).message
            );
          }
        }}
      >
        <fieldset disabled={!ready || busy}>
          <EmailField />
          <PasswordField />
          <Link className="justify-self-end" href="/forgot-password">
            Forgot password?
          </Link>
          {error ? <p role="alert">{error}</p> : message && <p role="status">{message}</p>}
          <button className="sk-btn" type="submit">
            {busy ? 'Signing in…' : 'Sign In'}
          </button>
        </fieldset>
      </form>
      <p>
        New to ShubhKarya?{' '}
        <Link href={'/register' + (target ? '?returnUrl=' + encodeURIComponent(target) : '')}>
          Create an account
        </Link>
      </p>
    </>
  );
}
