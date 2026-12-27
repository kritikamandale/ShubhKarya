'use client';
import { useState } from 'react';
import { SiteLink as Link } from '@/components/layout/SiteLink';
export default function Recovery({ reset = false }: { reset?: boolean }) {
  const [message, set] = useState(''),
    [busy, wait] = useState(false),
    [done, finish] = useState(false);
  return (
    <>
      <h1>{reset ? 'Set a new password' : 'Forgot your password?'}</h1>
      {!done && (
        <form
          className="grid gap-4"
          onSubmit={async (e) => {
            e.preventDefault();
            wait(true);
            const field = new FormData(e.currentTarget).get('field');
            try {
              const r = await fetch('/api/auth/recovery', {
                method: 'POST',
                body: JSON.stringify(
                  reset
                    ? { token: new URLSearchParams(location.search).get('token'), password: field }
                    : { email: field }
                ),
              });
              if (r.ok) {
                finish(true);
                set(
                  reset
                    ? 'Password updated. Sign in with your new password.'
                    : 'If this account exists, a reset link will arrive by email.'
                );
              } else set((await r.json()).error || 'Please try again later.');
            } catch {
              set('Unable to connect. Try again.');
            } finally {
              wait(false);
            }
          }}
        >
          <label>
            {reset ? 'New password' : 'Registered email'}
            <input
              required
              name="field"
              type={reset ? 'password' : 'email'}
              minLength={reset ? 8 : undefined}
              className="block w-full rounded border p-3"
              autoComplete={reset ? 'new-password' : 'email'}
            />
          </label>
          {reset && (
            <small>
              Use at least eight characters, an uppercase letter, a number and a special character.
            </small>
          )}
          <button className="sk-btn" disabled={busy}>
            {busy ? 'Please wait…' : reset ? 'Save password' : 'Email a reset link'}
          </button>
        </form>
      )}
      <p role="status" className="my-4">
        {message}
      </p>
      <Link href="/login">Back to sign in</Link>
    </>
  );
}
