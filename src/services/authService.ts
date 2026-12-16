import { ApiError, authApi, googleAuthUrl, MeDto } from '../lib/api';
import { TranslationSchema } from '../i18n/types';
import { AuthSession, CompanyRegistration, UserProfile } from '../types';

const SESSION_KEY = 'imari_auth_session_v1';
const COMPANY_KEY = 'imari_company_registration_v1';
const USER_PROFILE_KEY = 'imari_demo_user';
const INTRO_SESSION_KEY = 'imari_intro_completed_v1';

export interface AuthResult {
  ok: boolean;
  error?: string;
  errorCode?: keyof TranslationSchema['auth']['errors'];
  user?: UserProfile;
  /** Register returned 202 — a verification email was sent, no session yet. */
  pendingVerification?: boolean;
  message?: string;
}

// In-memory marker for the restored session. The real credential is the
// imari_rt refresh cookie; the access token lives inside lib/api.
let restoredSession: AuthSession | null = null;
let currentUser: UserProfile | null = null;

function saveProfile(user: UserProfile): void {
  try {
    localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(user));
  } catch {
    // storage unavailable — session still works
  }
}

function loadSavedProfile(email: string): Partial<UserProfile> {
  try {
    const raw = localStorage.getItem(USER_PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserProfile>;
      if (parsed.email?.toLowerCase() === email.toLowerCase()) return parsed;
    }
  } catch {
    // ignore
  }
  return {};
}

function toUserProfile(
  me: Pick<MeDto, 'fullName' | 'email' | 'role'>,
  company: CompanyRegistration | null,
): UserProfile {
  const saved = loadSavedProfile(me.email);
  return {
    name: saved.name || me.fullName,
    email: me.email,
    role: saved.role || company?.companyRole || (me.role === 'admin' ? 'Administrator' : 'Operator'),
    facility:
      saved.facility ||
      (company?.worksInCompany && company.companyName
        ? company.companyName
        : 'IMARI Facility'),
    avatarUrl: saved.avatarUrl || '',
    phone: saved.phone,
    bio: saved.bio,
    companyName: saved.companyName || (company?.worksInCompany ? company.companyName : undefined),
  };
}

/** Called by App after a successful refresh + /users/me round-trip. */
export function completeSessionRestore(me: MeDto): UserProfile {
  const company = getCompanyRegistration();
  const user = toUserProfile(me, company);
  currentUser = user;
  const now = Date.now();
  restoredSession = {
    token: '',
    email: me.email,
    issuedAt: now,
    expiresAt: Number.POSITIVE_INFINITY,
    rememberMe: true,
  };
  saveProfile(user);
  return user;
}

export function getSessionUser(): UserProfile | null {
  return currentUser;
}

export function getValidSession(): AuthSession | null {
  return restoredSession;
}

export function clearSession(): void {
  restoredSession = null;
  currentUser = null;
  sessionStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(SESSION_KEY);
}

export function getCompanyRegistration(): CompanyRegistration | null {
  try {
    const raw = localStorage.getItem(COMPANY_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CompanyRegistration;
    if (typeof parsed.worksInCompany !== 'boolean') return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveCompanyRegistration(registration: CompanyRegistration): void {
  localStorage.setItem(COMPANY_KEY, JSON.stringify(registration));
  markIntroCompleted();
}

export function hasCompletedIntro(): boolean {
  if (getValidSession()) return true;
  return sessionStorage.getItem(INTRO_SESSION_KEY) === 'true';
}

export function markIntroCompleted(): void {
  sessionStorage.setItem(INTRO_SESSION_KEY, 'true');
}

export function resetIntroSession(): void {
  sessionStorage.removeItem(INTRO_SESSION_KEY);
}

type AuthErrorKey = keyof TranslationSchema['auth']['errors'];

function fieldErrorKey(field: string): AuthErrorKey {
  switch (field) {
    case 'email':
      return 'invalidEmail';
    case 'password':
      return 'passwordMin';
    case 'fullName':
    case 'name':
      return 'nameRequired';
    case 'acceptTerms':
      return 'agreeTerms';
    default:
      return 'genericFailed';
  }
}

function mapApiError(err: unknown): { error: string; errorCode?: AuthErrorKey } {
  if (err instanceof ApiError) {
    if (err.code === 'VALIDATION_FAILED' && err.fieldErrors?.length) {
      const first = err.fieldErrors[0];
      return {
        error: first.messages[0] ?? err.message,
        errorCode: fieldErrorKey(first.field),
      };
    }
    switch (err.code) {
      case 'AUTH_INVALID_CREDENTIALS':
      case 'UNAUTHORIZED':
        return { errorCode: 'incorrectPassword', error: err.message };
      case 'CONFLICT':
        return { errorCode: 'accountExists', error: err.message };
      case 'EMAIL_NOT_VERIFIED':
        return { errorCode: 'emailNotVerified', error: err.message };
      case 'AUTH_ACCOUNT_LOCKED':
        return { errorCode: 'accountLocked', error: err.message };
      default:
        return { errorCode: 'genericFailed', error: err.message };
    }
  }
  return {
    errorCode: 'genericFailed',
    error: 'Could not reach the server. Please try again.',
  };
}

export async function registerAccount(params: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthResult> {
  const cleanName = params.name.trim();
  const cleanEmail = params.email.trim();

  if (cleanName.length < 2) {
    return {
      ok: false,
      errorCode: 'nameRequired',
      error: 'Please enter your full name (at least 2 characters).',
    };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return {
      ok: false,
      errorCode: 'invalidEmail',
      error: 'Please enter a valid email address.',
    };
  }
  if (params.password.length < 8) {
    return {
      ok: false,
      errorCode: 'passwordMin',
      error: 'Password must be at least 8 characters long.',
    };
  }

  try {
    const res = await authApi.register({
      email: cleanEmail,
      password: params.password,
      fullName: cleanName,
      acceptTerms: true,
    });
    if ('accessToken' in res) {
      const user = toUserProfile(res.user, getCompanyRegistration());
      currentUser = user;
      saveProfile(user);
      return { ok: true, user };
    }
    // REQUIRE_EMAIL_VERIFICATION=true → 202 MessageDto, no session yet.
    return { ok: true, pendingVerification: true, message: res.message };
  } catch (err) {
    return { ok: false, ...mapApiError(err) };
  }
}

export async function loginWithCredentials(params: {
  email: string;
  password: string;
  rememberMe: boolean;
}): Promise<AuthResult> {
  const cleanEmail = params.email.trim();

  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return {
      ok: false,
      errorCode: 'invalidEmail',
      error: 'Please enter a valid email address.',
    };
  }
  if (!params.password) {
    return {
      ok: false,
      errorCode: 'passwordRequired',
      error: 'Please enter your password.',
    };
  }

  try {
    const session = await authApi.login({
      email: cleanEmail,
      password: params.password,
      rememberMe: params.rememberMe,
    });
    const user = toUserProfile(session.user, getCompanyRegistration());
    currentUser = user;
    saveProfile(user);
    return { ok: true, user };
  } catch (err) {
    return { ok: false, ...mapApiError(err) };
  }
}

/**
 * Real Google sign-in: full-page navigation to the backend OAuth start.
 * The backend redirects back to /#/login?error=… or /#/dashboard.
 */
export function loginWithGoogle(): AuthResult {
  window.location.assign(googleAuthUrl(true));
  return { ok: true };
}

export async function requestPasswordReset(email: string): Promise<boolean> {
  try {
    await authApi.forgotPassword(email.trim());
    return true;
  } catch {
    return false;
  }
}

export function persistUpdatedUserProfile(updated: UserProfile): void {
  currentUser = updated;
  saveProfile(updated);
  void authApi
    .updateMe(updated.name)
    .catch(() => {
      // profile display fields are local; name sync is best-effort
    });
}
