export type UserRole = 'super_admin' | 'host' | 'vendor' | 'guest';

export interface User {
  id: string;
  email: string;
  phone?: string;
  name: string;
  avatar?: string;
  role: UserRole;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Session {
  user: User;
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

export interface JWTPayload {
  sub: string;
  email: string;
  role: UserRole;
  sid?: string;
  jti: string;
  iat: number;
  exp: number;
}

export interface LoginInput {
  email: string;
  password: string;
}

export type { RegisterInput } from '@/lib/validators/auth.schema';
export interface AuthResponse {
  user: User;
  csrfToken: string;
}
