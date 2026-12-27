'use client';
import { SiteLink as Link } from '@/components/layout/SiteLink';
import { useSearchParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { submitAccount, returnPath } from '@/lib/auth/client';
import { RegisterSchema } from '@/lib/validators/auth.schema';
import { EmailField, PasswordField, useReady } from './AccountFields';
export default function RegisterForm() {
  const ready = useReady(),
    params = useSearchParams(),
    router = useRouter();
  const target = returnPath(params.get('returnUrl'));
  const login = '/login?' + (target ? 'returnUrl=' + encodeURIComponent(target) + '&' : '');
  const [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  return (
    <>
      <h1>Sign up</h1>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          const result = RegisterSchema.safeParse({
            ...Object.fromEntries(form),
            terms: form.has('terms'),
          });
          if (!result.success) return setError(result.error.issues[0].message);
          if (form.get('confirmation') !== result.data.password)
            return setError('Passwords do not match.');
          setError('');
          setBusy(true);
          try {
            await submitAccount('register', result.data);
            router.replace(login + 'registered=true');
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
          <div>
            <label htmlFor="role">Account type</label>
            <select
              id="role"
              name="role"
              defaultValue={
                params.get('role') === 'vendor' || target.startsWith('/vendor/') ? 'vendor' : 'host'
              }
            >
              <option value="host">Event host</option>
              <option value="vendor">Vendor or agency</option>
            </select>
          </div>
          <div>
            <label htmlFor="fullName">Full name</label>
            <input required name="fullName" id="fullName" autoComplete="name" />
          </div>
          <EmailField />
          <div>
            <label htmlFor="phone">Phone · India (+91)</label>
            <input
              required
              id="phone"
              name="phone"
              maxLength={10}
              type="tel"
              autoComplete="tel-national"
              placeholder="10-digit mobile number"
            />
          </div>
          <PasswordField creating />
          <small id="rules">
            Use 8 or more characters with a capital letter, number and symbol.
          </small>
          <PasswordField creating confirm />
          <label className="consent">
            <input required type="checkbox" name="terms" />I agree to the account terms. I’ll
            provide accurate details and only share information I have permission to use.
          </label>
          {error && <p role="alert">{error}</p>}
          <button className="sk-btn" type="submit">
            {busy ? 'Creating account…' : 'Create account'}
          </button>
        </fieldset>
      </form>
      <p>
        Already registered? <Link href={target ? login.slice(0, -1) : '/login'}>Sign in</Link>
      </p>
    </>
  );
}
