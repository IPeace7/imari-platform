export type AppRoute =
  | 'intro'
  | 'landing'
  | 'login'
  | 'signup'
  | 'forgot-password'
  | 'reset-password'
  | 'verify-email'
  | 'dashboard'
  | 'conveyor'
  | 'compost'
  | 'monitor'
  | 'reports'
  | 'alerts';

export interface CompanyRegistration {
  worksInCompany: boolean;
  companyName: string;
  companyRole: string;
  sectorOrCity: string;
  registeredAt: string;
}

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  facility: string;
  avatarUrl: string;
  phone?: string;
  bio?: string;
  companyName?: string;
}

export interface AuthSession {
  token: string;
  email: string;
  issuedAt: number;
  expiresAt: number;
  rememberMe: boolean;
}

export type SystemRunState = 'Running' | 'Paused' | 'Stopped';

export interface SortingArmItem {
  id: string;
  name: string;
  title: string;
  category: 'Organic' | 'Plastic' | 'Metal';
  status: 'Active' | 'Paused' | 'Stopped';
  successfulSorts: number;
  sharePercent: number;
  accent: 'green' | 'blue' | 'slate';
}

export interface ConveyorEventItem {
  id: string;
  title: string;
  description: string;
  time: string;
  severity: 'Normal' | 'Info' | 'Success' | 'Warning' | 'Critical';
}

export interface AlertRecord {
  id: string;
  time: string;
  date: string;
  severity: 'High' | 'Warning' | 'Info';
  component: string;
  title: string;
  detail: string;
  status: 'Active' | 'Resolved';
}

export interface ActivityRecord {
  id: string;
  time: string;
  event: string;
  component: string;
  details: string;
  status: 'Info' | 'Success' | 'Event';
}

export interface BatchRecord {
  id: string;
  startDate: string;
  endDate: string;
  inputKg: number;
  outputKg: number | null;
  status: 'Processing' | 'Completed';
}
