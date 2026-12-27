'use client';
import { useEffect } from 'react';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/authStore';

export function useDashboardSession() {
  useEffect(() => {
    localStorage.removeItem('milap-auth');
    const controller = new AbortController();
    fetch('/api/users/me', { signal: controller.signal, cache: 'no-store' })
      .then(async (res) => {
        if (res.status === 401) {
          location.replace('/login');
          return;
        }
        if (!res.ok) throw new Error();
        const { user } = await res.json();
        if (!controller.signal.aborted) useAuthStore.getState().setUser(user);
      })
      .catch(() => {
        if (!controller.signal.aborted) toast.error('Unable to load account details.');
      });
    return () => controller.abort();
  }, []);
}

export function useAuth() {
  const state = useAuthStore();
  async function logout() {
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      if (!res.ok) throw new Error();
      state.logout();
      location.replace('/login');
    } catch {
      toast.error('Could not sign out. Please try again.');
    }
  }
  return { ...state, role: state.user?.role, logout };
}
