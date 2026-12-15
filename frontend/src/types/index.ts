export type AuthMode = 'login' | 'register' | 'forgot';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  number: string;
  password: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

export interface UpdateProfileRequest {
  name: string;
  number: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface UserProfile {
  id?: number;
  name: string;
  email: string;
  number: string;
  createdAt?: string | null;
  created_at?: string | null;
  active: boolean;
}
