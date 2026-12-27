'use client';
import { useState, useSyncExternalStore } from 'react';
import { Eye, EyeOff } from 'lucide-react';
export function useReady() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
}
export function PasswordField({
  creating = false,
  confirm = false,
}: {
  creating?: boolean;
  confirm?: boolean;
}) {
  const [show, toggle] = useState(false);
  const id = confirm ? 'confirmation' : 'password';
  return (
    <div>
      <label htmlFor={id}>{confirm ? 'Confirm password' : 'Password'}</label>
      <div className="password-entry">
        <input
          required
          id={id}
          name={id}
          autoComplete={creating ? 'new-password' : 'current-password'}
          type={show ? 'text' : 'password'}
          aria-describedby={creating && !confirm ? 'rules' : undefined}
        />
        <button
          type="button"
          aria-label={(show ? 'Hide ' : 'Show ') + (confirm ? 'confirmation' : 'password')}
          aria-pressed={show}
          onClick={() => toggle(!show)}
        >
          {show ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </div>
    </div>
  );
}
export function EmailField() {
  return (
    <div>
      <label htmlFor="email">Email</label>
      <input
        required
        id="email"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
      />
    </div>
  );
}
