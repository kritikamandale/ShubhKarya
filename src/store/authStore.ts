'use client';

import { create } from 'zustand';
import type { User, UserRole } from '@/types/auth.types';

interface AuthState {
  user: User | null;
  csrfToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  setUser: (user: User | null) => void;
  setCsrfToken: (token: string | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  csrfToken: null,
  isLoading: false,
  isAuthenticated: false,

  setUser: (user) => set({ user, isAuthenticated: user !== null }),

  setCsrfToken: (csrfToken) => set({ csrfToken }),

  setLoading: (isLoading) => set({ isLoading }),

  logout: () => set({ user: null, csrfToken: null, isAuthenticated: false }),
}));
