// Thin fetch wrapper for the IMARI backend.
// - Access token lives in memory only (never localStorage).
// - The refresh cookie (imari_rt) is sent via credentials: 'include'.
// - On AUTH_TOKEN_EXPIRED we refresh once through a shared in-flight promise —
//   two concurrent refreshes with the same cookie look like token theft.
// - Any other 401 means the session is dead: clear state and notify the app.

const API_URL =
  (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:3000';
const BASE = `${API_URL.replace(/\/+$/, '')}/v1`;

export const API_BASE_URL = API_URL;

export interface FieldError {
  field: string;
  messages: string[];
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly fieldErrors?: FieldError[],
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface ProblemBody {
  code?: string;
  detail?: string;
  title?: string;
  errors?: FieldError[];
}

let accessToken: string | null = null;
export const getAccessToken = () => accessToken;

let unauthorizedHandler: (() => void) | null = null;
export const setUnauthorizedHandler = (fn: () => void) => {
  unauthorizedHandler = fn;
};

let refreshPromise: Promise<boolean> | null = null;

async function doRefresh(): Promise<boolean> {
  try {
    const res = await fetch(`${BASE}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    });
    if (!res.ok) {
      accessToken = null;
      return false;
    }
    const data = (await res.json()) as { accessToken: string };
    accessToken = data.accessToken;
    return true;
  } catch {
    accessToken = null;
    return false;
  }
}

// Returns true when a fresh access token is available.
// The shared promise is cleared only after it fully settles, so concurrent
// callers can never trigger a second refresh with the same cookie.
export function refreshSession(): Promise<boolean> {
  if (!refreshPromise) {
    const p = doRefresh();
    refreshPromise = p;
    void p.finally(() => {
      if (refreshPromise === p) refreshPromise = null;
    });
  }
  return refreshPromise;
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  auth?: boolean;
  retried?: boolean;
}

async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (opts.body !== undefined) headers['content-type'] = 'application/json';
  if (opts.auth !== false && accessToken)
    headers.authorization = `Bearer ${accessToken}`;

  const res = await fetch(`${BASE}${path}`, {
    method: opts.method ?? 'GET',
    headers,
    credentials: 'include',
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });

  if (res.status === 204) return undefined as T;

  const data = (await res.json().catch(() => null)) as ProblemBody | T | null;
  if (!res.ok) {
    const problem = data as ProblemBody | null;
    const code = problem?.code ?? `HTTP_${res.status}`;

    if (res.status === 401) {
      if (code === 'AUTH_TOKEN_EXPIRED' && !opts.retried) {
        const refreshed = await refreshSession();
        if (refreshed) return request<T>(path, { ...opts, retried: true });
        accessToken = null;
        unauthorizedHandler?.();
      } else {
        accessToken = null;
        unauthorizedHandler?.();
      }
    }

    throw new ApiError(
      res.status,
      code,
      problem?.detail ?? problem?.title ?? res.statusText,
      problem?.errors,
    );
  }

  return data as T;
}

// ---- Auth ----

export interface AuthUserDto {
  id: string;
  email: string;
  fullName: string;
  role: 'admin' | 'operator';
}

export interface AuthSession {
  user: AuthUserDto;
  accessToken: string;
  expiresIn: number;
}

export interface MeDto extends AuthUserDto {
  siteId: string;
  createdAt: string;
}

export interface MessageDto {
  message: string;
}

const storeSession = (s: AuthSession): AuthSession => {
  accessToken = s.accessToken;
  return s;
};

export const authApi = {
  register: (body: {
    email: string;
    password: string;
    fullName: string;
    acceptTerms: boolean;
  }) =>
    // 201 AuthSession when verification is off, 202 MessageDto when on
    request<AuthSession | MessageDto>('/auth/register', {
      method: 'POST',
      body,
      auth: false,
    }).then((r) => {
      if ('accessToken' in r) accessToken = r.accessToken;
      return r;
    }),

  login: (body: { email: string; password: string; rememberMe?: boolean }) =>
    request<AuthSession>('/auth/login', {
      method: 'POST',
      body,
      auth: false,
    }).then(storeSession),

  logout: () =>
    request<void>('/auth/logout', { method: 'POST' }).finally(() => {
      accessToken = null;
    }),

  forgotPassword: (email: string) =>
    request<MessageDto>('/auth/forgot-password', {
      method: 'POST',
      body: { email },
      auth: false,
    }),

  resetPassword: (token: string, newPassword: string) =>
    request<void>('/auth/reset-password', {
      method: 'POST',
      body: { token, newPassword },
      auth: false,
    }),

  verifyEmail: (token: string) =>
    request<void>('/auth/verify-email', {
      method: 'POST',
      body: { token },
      auth: false,
    }),

  resendVerification: (email: string) =>
    request<MessageDto>('/auth/resend-verification', {
      method: 'POST',
      body: { email },
      auth: false,
    }),

  me: () => request<MeDto>('/users/me'),

  updateMe: (fullName: string) =>
    request<MeDto>('/users/me', { method: 'PATCH', body: { fullName } }),
};

// ---- Reference data ----

export interface ChamberDto {
  id: string;
  code: string;
  name: string;
  capacityKg: number | null;
  status: string;
  activeBatchCode: string | null;
  createdAt: string;
}

export interface ChamberListDto {
  items: ChamberDto[];
  nextCursor: string | null;
}

export const chambersApi = {
  list: (params: { limit?: number; cursor?: string } = {}) => {
    const q = new URLSearchParams();
    if (params.limit) q.set('limit', String(params.limit));
    if (params.cursor) q.set('cursor', params.cursor);
    const suffix = q.size ? `?${q}` : '';
    return request<ChamberListDto>(`/chambers${suffix}`);
  },
};

// Full-page navigation to Google — never fetch. rememberMe=true → 30-day cookie.
export function googleAuthUrl(rememberMe: boolean): string {
  const url = `${API_URL.replace(/\/+$/, '')}/v1/auth/google`;
  return rememberMe ? `${url}?rememberMe=true` : url;
}
