import type {
  ChangePasswordRequest,
  ForgotPasswordRequest,
  LoginRequest,
  RegisterRequest,
  ResetPasswordRequest,
  UpdateProfileRequest,
  UserProfile,
} from '../types';

const TOKEN_STORAGE_KEY = 'piggybank_auth_token';

export class UnauthorizedError extends Error {
  constructor(message = 'Session expired. Please sign in again.') {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

export function getStoredToken(): string | null {
  try {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    return token && token.trim().length > 0 ? token : null;
  } catch {
    return null;
  }
}

export function saveToken(token: string): void {
  try {
    localStorage.setItem(TOKEN_STORAGE_KEY, token.trim());
  } catch {
    // Ignore storage quota errors
  }
}

export function clearToken(): void {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

function getApiBaseUrl(): string {
  const trimmed = (import.meta.env.VITE_API_BASE_URL ?? '').trim();
  if (!trimmed || trimmed === '/') {
    return '';
  }
  return trimmed.replace(/\/+$/, '');
}

function buildUrl(path: string): string {
  const base = getApiBaseUrl();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return base ? `${base}${normalizedPath}` : normalizedPath;
}

async function parseErrorMessage(response: Response): Promise<string> {
  const fallback = `Request failed (HTTP ${response.status})`;
  let raw = '';
  try {
    raw = (await response.text()).trim();
  } catch {
    return fallback;
  }

  if (!raw) {
    return fallback;
  }

  try {
    const parsed = JSON.parse(raw) as { message?: string };
    if (parsed && typeof parsed.message === 'string' && parsed.message.trim()) {
      return parsed.message.trim();
    }
  } catch {
    return raw;
  }

  return fallback;
}

async function request(
  path: string,
  options: RequestInit = {},
  requiresAuth = false
): Promise<Response> {
  const headers = new Headers(options.headers);
  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json');
  }
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (requiresAuth) {
    const token = getStoredToken();
    if (!token) {
      clearToken();
      throw new UnauthorizedError('Please sign in to continue.');
    }
    headers.set('Authorization', `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path), {
      ...options,
      headers,
    });
  } catch {
    throw new Error(
      'Unable to reach the PiggyBank server. Please make sure the backend service is running.'
    );
  }

  if (!response.ok) {
    const message = await parseErrorMessage(response);
    if (requiresAuth && (response.status === 401 || response.status === 403)) {
      clearToken();
      throw new UnauthorizedError(message || 'Session expired. Please sign in again.');
    }
    throw new Error(message);
  }

  return response;
}

export const piggyBankApi = {
  async login(payload: LoginRequest): Promise<string> {
    const response = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: payload.email.trim(),
        password: payload.password,
      }),
    });
    const token = (await response.text()).trim();
    if (!token) {
      throw new Error('Server returned an empty authentication token.');
    }
    saveToken(token);
    return token;
  },

  async register(payload: RegisterRequest): Promise<UserProfile> {
    const response = await request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: payload.name.trim(),
        email: payload.email.trim(),
        number: payload.number.trim(),
        password: payload.password,
      }),
    });
    const created = (await response.json()) as UserProfile;
    return {
      ...created,
      createdAt: created.createdAt ?? created.created_at ?? null,
      active: created.active ?? true,
    };
  },

  async forgotPassword(payload: ForgotPasswordRequest): Promise<string> {
    const response = await request('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({
        email: payload.email.trim(),
      }),
    });
    return (await response.text()).trim();
  },

  async resetPassword(payload: ResetPasswordRequest): Promise<string> {
    const response = await request('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({
        token: payload.token.trim(),
        newPassword: payload.newPassword,
      }),
    });
    const text = (await response.text()).trim();
    return text || 'Password reset successfully';
  },

  async getProfile(): Promise<UserProfile> {
    const response = await request('/api/user/me', { method: 'GET' }, true);
    return (await response.json()) as UserProfile;
  },

  async updateProfile(payload: UpdateProfileRequest): Promise<UserProfile> {
    const response = await request(
      '/api/user/me',
      {
        method: 'PUT',
        body: JSON.stringify({
          name: payload.name.trim(),
          number: payload.number.trim(),
        }),
      },
      true
    );
    return (await response.json()) as UserProfile;
  },

  async changePassword(payload: ChangePasswordRequest): Promise<string> {
    const response = await request(
      '/api/user/me/password',
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
      true
    );
    const text = (await response.text()).trim();
    return text || 'Password changed successfully';
  },
};
