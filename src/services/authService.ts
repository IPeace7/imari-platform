import { ASSETS } from '../data/imariData';
import { TranslationSchema } from '../i18n/types';
import { AuthSession, CompanyRegistration, UserProfile } from '../types';

const ACCOUNTS_KEY = 'imari_registered_accounts_v1';
const SESSION_KEY = 'imari_auth_session_v1';
const COMPANY_KEY = 'imari_company_registration_v1';
const USER_PROFILE_KEY = 'imari_demo_user';
const INTRO_SESSION_KEY = 'imari_intro_completed_v1';

interface StoredAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  salt: string;
  role: string;
  facility: string;
  companyName?: string;
  avatarUrl: string;
  createdAt: string;
  provider: 'password' | 'google-demo';
}

export interface AuthResult {
  ok: boolean;
  error?: string;
  errorCode?: keyof TranslationSchema['auth']['errors'];
  user?: UserProfile;
  session?: AuthSession;
}

const DEFAULT_DEMO_EMAIL = 'amina.uwase@imari.rw';
const DEFAULT_DEMO_SALT = 'imari-rw-2026-salt';

async function hashPassword(password: string, salt: string): Promise<string> {
  const input = `${salt}:${password}`;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(input);
    const digest = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback hash only if subtle crypto is unavailable
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv-${(hash >>> 0).toString(16)}`;
}

function generateToken(): string {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const bytes = new Uint8Array(24);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return `imari_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}

async function loadAccounts(): Promise<StoredAccount[]> {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredAccount[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Re-seed below if storage is corrupt
  }

  const demoHash = await hashPassword('Imari@2026', DEFAULT_DEMO_SALT);
  const seeded: StoredAccount[] = [
    {
      id: 'acc-demo-amina',
      name: 'Amina Uwase',
      email: DEFAULT_DEMO_EMAIL,
      passwordHash: demoHash,
      salt: DEFAULT_DEMO_SALT,
      role: 'Facility Operations Lead',
      facility: 'Kigali Central Composting Hub',
      companyName: 'IMARI Rwanda',
      avatarUrl: ASSETS.userAvatar,
      createdAt: new Date().toISOString(),
      provider: 'password',
    },
  ];
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(seeded));
  return seeded;
}

function saveAccounts(accounts: StoredAccount[]): void {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

function createAndStoreSession(email: string, rememberMe: boolean): AuthSession {
  const now = Date.now();
  const ttlMs = rememberMe ? 7 * 24 * 60 * 60 * 1000 : 8 * 60 * 60 * 1000;
  const session: AuthSession = {
    token: generateToken(),
    email,
    issuedAt: now,
    expiresAt: now + ttlMs,
    rememberMe,
  };

  sessionStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem('imari_demo_auth');

  if (rememberMe) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } else {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }
  return session;
}

function toUserProfile(account: StoredAccount, company: CompanyRegistration | null): UserProfile {
  let savedCustom: Partial<UserProfile> = {};
  try {
    const raw = localStorage.getItem(USER_PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserProfile>;
      if (parsed.email?.toLowerCase() === account.email.toLowerCase()) {
        savedCustom = parsed;
      }
    }
  } catch {
    savedCustom = {};
  }

  const facilityFromCompany =
    company?.worksInCompany && company.companyName
      ? company.companyName
      : account.facility;

  return {
    name: savedCustom.name || account.name,
    email: account.email,
    role: savedCustom.role || company?.companyRole || account.role,
    facility: savedCustom.facility || facilityFromCompany,
    companyName: savedCustom.companyName || company?.companyName || account.companyName,
    avatarUrl: savedCustom.avatarUrl || account.avatarUrl,
    phone: savedCustom.phone,
    bio: savedCustom.bio,
  };
}

export function getValidSession(): AuthSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (!parsed?.token || !parsed?.email || typeof parsed.expiresAt !== 'number') {
      return null;
    }
    if (Date.now() > parsed.expiresAt) {
      clearSession();
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearSession(): void {
  sessionStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem('imari_demo_auth');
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

export async function registerAccount(params: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthResult> {
  const cleanName = params.name.trim();
  const cleanEmail = params.email.trim().toLowerCase();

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
  if (params.password.length < 6) {
    return {
      ok: false,
      errorCode: 'passwordMin',
      error: 'Password must be at least 6 characters long.',
    };
  }

  const accounts = await loadAccounts();
  if (accounts.some((a) => a.email.toLowerCase() === cleanEmail)) {
    return {
      ok: false,
      errorCode: 'accountExists',
      error: 'An account with this email already exists. Please switch to Login to sign in.',
    };
  }

  const company = getCompanyRegistration();
  const salt = generateToken().slice(0, 16);
  const passwordHash = await hashPassword(params.password, salt);

  const newAccount: StoredAccount = {
    id: `acc-${Date.now()}`,
    name: cleanName,
    email: cleanEmail,
    passwordHash,
    salt,
    role: company?.worksInCompany && company.companyRole ? company.companyRole : 'System Operator',
    facility:
      company?.worksInCompany && company.companyName
        ? company.companyName
        : 'Kigali Central Composting Hub',
    companyName: company?.worksInCompany ? company.companyName : undefined,
    avatarUrl: ASSETS.userAvatar,
    createdAt: new Date().toISOString(),
    provider: 'password',
  };

  saveAccounts([...accounts, newAccount]);
  const session = createAndStoreSession(cleanEmail, true);
  const user = toUserProfile(newAccount, company);
  localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(user));

  return { ok: true, user, session };
}

export async function loginWithCredentials(params: {
  email: string;
  password: string;
  rememberMe: boolean;
}): Promise<AuthResult> {
  const cleanEmail = params.email.trim().toLowerCase();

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

  const accounts = await loadAccounts();
  const account = accounts.find((a) => a.email.toLowerCase() === cleanEmail);
  if (!account) {
    return {
      ok: false,
      errorCode: 'accountNotFound',
      error: 'No account found with this email address. Please sign up first or use the demo operator credentials.',
    };
  }

  const attemptedHash = await hashPassword(params.password, account.salt);
  if (attemptedHash !== account.passwordHash) {
    return {
      ok: false,
      errorCode: 'incorrectPassword',
      error: 'Incorrect password. Please check your password and try again.',
    };
  }

  const company = getCompanyRegistration();
  const session = createAndStoreSession(cleanEmail, params.rememberMe);
  const user = toUserProfile(account, company);
  localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(user));

  return { ok: true, user, session };
}

export async function loginWithGoogleDemoAccount(): Promise<AuthResult> {
  const accounts = await loadAccounts();
  const company = getCompanyRegistration();
  const demoAccount = accounts[0];
  const session = createAndStoreSession(demoAccount.email, true);
  const user = toUserProfile(demoAccount, company);
  localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(user));
  return { ok: true, user, session };
}

export function persistUpdatedUserProfile(updated: UserProfile): void {
  localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(updated));
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return;
    const accounts = JSON.parse(raw) as StoredAccount[];
    const nextAccounts = accounts.map((acc) =>
      acc.email.toLowerCase() === updated.email.toLowerCase()
        ? {
            ...acc,
            name: updated.name,
            role: updated.role,
            facility: updated.facility,
            avatarUrl: updated.avatarUrl,
          }
        : acc
    );
    saveAccounts(nextAccounts);
  } catch {
    // Ignore storage sync failure
  }
}
