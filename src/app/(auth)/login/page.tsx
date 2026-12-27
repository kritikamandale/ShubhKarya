'use client';

import { Suspense, useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {useSyncExternalStore} from 'react'
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';

function LoginForm() {
  const ready=useSyncExternalStore(()=>()=>{},()=>true,()=>false)
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, user, isAuthenticated } = useAuth();

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if(searchParams.get('verification')==='success')setSuccess('Email verified. Sign in to continue.')
    if(searchParams.get('verification')==='expired')setError('This verification link has expired or was already used.')
    if (searchParams.get('registered') === 'true') {
      setSuccess('Account created! Please log in.');
    }
  }, [searchParams]);

  // Redirect if already logged in
  useEffect(() => {
    if (!isAuthenticated || !user) return;
    if (user.role === 'super_admin') router.replace('/admin/dashboard');
    else if (user.role === 'vendor') router.replace('/vendor/dashboard');
    else {const target=searchParams.get('returnUrl');router.replace(target?.startsWith('/host/')?target:'/host/dashboard')}
  }, [isAuthenticated,user,router,searchParams]);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(form.email, form.password);

    if (result.error) {
      setError(result.error);
      setLoading(false);
    }
    // on success the useEffect above handles the redirect
  }

  return (
    <>
      <h1 className="text-3xl font-cinzel font-bold mb-8 text-center text-[#C9933A]">Login</h1>

          {success && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">
              {success}
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}><fieldset className="space-y-4 min-w-0" disabled={!ready}>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email</label><input id="email" name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                required
                autoComplete="email"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C9933A] text-gray-900 placeholder:text-gray-400 bg-white/50 backdrop-blur-sm"
                placeholder="Enter your email"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">Password</label><input id="password" name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                required
                autoComplete="current-password"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C9933A] text-gray-900 placeholder:text-gray-400 bg-white/50 backdrop-blur-sm"
                placeholder="Enter your password"
              />
            </div>

            <div className="flex justify-end">
              <Link href="/forgot-password" className="text-sm text-[#C9933A] hover:underline font-medium">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#C9933A] text-white font-semibold py-3 rounded-lg hover:bg-[#B07D2C] transition disabled:opacity-60 shadow-md"
            >
              {loading ? 'Logging in…' : 'Login'}
            </button>
          </fieldset></form>

          <p className="mt-6 text-center text-sm text-gray-600">
            Don&apos;t have an account?{' '}
            <Link href={searchParams.get('returnUrl')?.startsWith('/host/')?'/register?returnUrl='+encodeURIComponent(searchParams.get('returnUrl')!):'/register'} className="text-[#C9933A] font-semibold hover:underline">
              Register
            </Link>
          </p>
    </>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
