import { useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { CinematicIntro } from './components/CinematicIntro';
import { ProfileModal } from './components/ProfileModal';
import { SettingsModal } from './components/SettingsModal';
import { ASSETS, INITIAL_ALERTS_TABLE } from './data/imariData';
import { formatMsg, useLanguage } from './i18n/LanguageContext';
import { AlertsPage } from './pages/AlertsPage';
import { AuthPage } from './pages/AuthPage';
import { CompostPage } from './pages/CompostPage';
import { ConveyorPage } from './pages/ConveyorPage';
import { DashboardPage } from './pages/DashboardPage';
import { LandingPage } from './pages/LandingPage';
import { MonitorPage } from './pages/MonitorPage';
import { ReportsPage } from './pages/ReportsPage';
import {
  clearSession,
  getCompanyRegistration,
  getValidSession,
  hasCompletedIntro,
  loginWithCredentials,
  loginWithGoogleDemoAccount,
  markIntroCompleted,
  persistUpdatedUserProfile,
  registerAccount,
  resetIntroSession,
  saveCompanyRegistration,
} from './services/authService';
import { AlertRecord, AppRoute, CompanyRegistration, UserProfile } from './types';

const VALID_ROUTES: AppRoute[] = [
  'intro',
  'landing',
  'login',
  'signup',
  'dashboard',
  'conveyor',
  'compost',
  'monitor',
  'reports',
  'alerts',
];

const PROTECTED_ROUTES: AppRoute[] = [
  'dashboard',
  'conveyor',
  'compost',
  'monitor',
  'reports',
  'alerts',
];

const DEFAULT_USER: UserProfile = {
  name: 'Amina Uwase',
  email: 'amina.uwase@imari.rw',
  role: 'Facility Operations Lead',
  facility: 'Kigali Central Composting Hub',
  avatarUrl: ASSETS.userAvatar,
};

function readRawHashRoute(): AppRoute | null {
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase() as AppRoute;
  if (!hash) return null;
  return VALID_ROUTES.includes(hash) ? hash : 'landing';
}

function loadSavedUser(sessionEmail?: string): UserProfile {
  try {
    const saved = localStorage.getItem('imari_demo_user');
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<UserProfile>;
      if (!sessionEmail || parsed.email?.toLowerCase() === sessionEmail.toLowerCase()) {
        return { ...DEFAULT_USER, ...parsed };
      }
    }
  } catch {
    // Fallback below
  }
  return sessionEmail ? { ...DEFAULT_USER, email: sessionEmail } : DEFAULT_USER;
}

export default function App() {
  const { t } = useLanguage();
  const initialSession = getValidSession();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => Boolean(initialSession));
  const [companyRegistration, setCompanyRegistration] = useState<CompanyRegistration | null>(() =>
    getCompanyRegistration()
  );

  const [pendingProtectedRoute, setPendingProtectedRoute] = useState<AppRoute | null>(() => {
    if (initialSession) return null;
    const raw = readRawHashRoute();
    return raw && PROTECTED_ROUTES.includes(raw) ? raw : null;
  });

  const [authRedirectRoute, setAuthRedirectRoute] = useState<AppRoute | null>(() => {
    if (initialSession) return null;
    const raw = readRawHashRoute();
    if (raw && PROTECTED_ROUTES.includes(raw)) {
      return raw;
    }
    return null;
  });

  const [route, setRoute] = useState<AppRoute>(() => {
    const raw = readRawHashRoute();

    if (initialSession) {
      if (!raw || raw === 'intro') return 'dashboard';
      return raw;
    }

    if (raw && PROTECTED_ROUTES.includes(raw)) {
      return 'login';
    }

    if (raw === 'login' || raw === 'signup' || raw === 'landing' || raw === 'intro') {
      return raw;
    }

    return hasCompletedIntro() ? 'landing' : 'intro';
  });

  const [user, setUser] = useState<UserProfile>(() => loadSavedUser(initialSession?.email));
  const [alerts, setAlerts] = useState<AlertRecord[]>(INITIAL_ALERTS_TABLE);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileEditMode, setProfileEditMode] = useState(false);

  // Keep URL hash synchronized when initial route guard redirected a protected URL
  useEffect(() => {
    if (!isAuthenticated && PROTECTED_ROUTES.includes(readRawHashRoute() ?? 'landing')) {
      window.location.hash = '#/login';
    }
  }, [isAuthenticated]);

  // Guard every manual URL hash change (#/dashboard, etc.)
  useEffect(() => {
    const onHashChange = () => {
      const requested = readRawHashRoute() ?? (hasCompletedIntro() ? 'landing' : 'intro');

      if (!isAuthenticated && PROTECTED_ROUTES.includes(requested)) {
        setPendingProtectedRoute(requested);
        setAuthRedirectRoute(requested);
        setRoute('login');
        window.location.hash = '#/login';
        return;
      }

      if (isAuthenticated && (requested === 'login' || requested === 'signup' || requested === 'intro')) {
        setRoute('dashboard');
        window.location.hash = '#/dashboard';
        return;
      }

      setRoute(requested);
    };

    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [isAuthenticated]);

  const navigate = (nextRoute: AppRoute) => {
    if (!isAuthenticated && PROTECTED_ROUTES.includes(nextRoute)) {
      setPendingProtectedRoute(nextRoute);
      setAuthRedirectRoute(nextRoute);
      setRoute('login');
      window.location.hash = '#/login';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (nextRoute !== 'login' && nextRoute !== 'signup') {
      setAuthRedirectRoute(null);
    }

    setRoute(nextRoute);
    if (nextRoute === 'intro') {
      window.location.hash = '#/intro';
    } else if (nextRoute === 'landing') {
      window.location.hash = '#/landing';
    } else {
      window.location.hash = `#/${nextRoute}`;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleIntroComplete = (registration: CompanyRegistration) => {
    saveCompanyRegistration(registration);
    setCompanyRegistration(registration);
    navigate('landing');
  };

  const handleSkipIntroToLogin = () => {
    markIntroCompleted();
    navigate('login');
  };

  const handleOpenIntroEditor = () => {
    resetIntroSession();
    navigate('intro');
  };

  const finishAuthNavigation = (authenticatedUser: UserProfile) => {
    setUser(authenticatedUser);
    setIsAuthenticated(true);
    setAuthRedirectRoute(null);
    const destination =
      pendingProtectedRoute && PROTECTED_ROUTES.includes(pendingProtectedRoute)
        ? pendingProtectedRoute
        : 'dashboard';
    setPendingProtectedRoute(null);
    setRoute(destination);
    window.location.hash = `#/${destination}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogin = async (params: {
    email: string;
    password: string;
    rememberMe: boolean;
  }) => {
    const result = await loginWithCredentials(params);
    if (result.ok && result.user) {
      markIntroCompleted();
      finishAuthNavigation(result.user);
    }
    return result;
  };

  const handleSignUp = async (params: { name: string; email: string; password: string }) => {
    const result = await registerAccount(params);
    if (result.ok && result.user) {
      markIntroCompleted();
      finishAuthNavigation(result.user);
    }
    return result;
  };

  const handleGoogleAuth = async () => {
    const result = await loginWithGoogleDemoAccount();
    if (result.ok && result.user) {
      markIntroCompleted();
      finishAuthNavigation(result.user);
    }
    return result;
  };

  const handleLogout = () => {
    clearSession();
    setIsAuthenticated(false);
    setPendingProtectedRoute(null);
    setAuthRedirectRoute(null);
    setSettingsOpen(false);
    setProfileOpen(false);
    setRoute('login');
    window.location.hash = '#/login';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateUser = (updated: UserProfile) => {
    setUser(updated);
    persistUpdatedUserProfile(updated);
  };

  const handleToggleAlertStatus = (id: string) => {
    setAlerts((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, status: a.status === 'Active' ? 'Resolved' : 'Active' } : a
      )
    );
  };

  const activeAlertCount = alerts.filter((a) => a.status === 'Active').length;

  // Stage 1-3 Cinematic Introduction & Company Identification
  if (route === 'intro' && !isAuthenticated) {
    return (
      <CinematicIntro
        initialRegistration={companyRegistration}
        onComplete={handleIntroComplete}
        onSkipToLogin={handleSkipIntroToLogin}
      />
    );
  }

  // Public Landing Page
  if (route === 'landing') {
    return (
      <LandingPage
        onNavigate={navigate}
        isAuthenticated={isAuthenticated}
        companyRegistration={companyRegistration}
        onOpenIntro={!isAuthenticated ? handleOpenIntroEditor : undefined}
      />
    );
  }

  const routeLabels: Partial<Record<AppRoute, string>> = {
    dashboard: t.shell.nav.dashboard,
    conveyor: t.shell.nav.conveyor,
    compost: t.shell.nav.compost,
    monitor: t.shell.nav.monitor,
    reports: t.shell.nav.reports,
    alerts: t.shell.nav.alerts,
  };
  const authRedirectNotice = authRedirectRoute
    ? formatMsg(t.auth.redirectRequiredTemplate, {
        route: routeLabels[authRedirectRoute] || t.shell.nav.dashboard,
      })
    : null;

  // Login & Sign Up Pages (strictly block protected workspace unless authenticated)
  if (route === 'login' || route === 'signup' || !isAuthenticated) {
    const authMode = route === 'signup' ? 'signup' : 'login';
    return (
      <AuthPage
        mode={authMode}
        onSwitchMode={(m) => navigate(m)}
        onLogin={handleLogin}
        onSignUp={handleSignUp}
        onGoogleAuth={handleGoogleAuth}
        onNavigate={navigate}
        authRedirectNotice={authRedirectNotice}
        companyRegistration={companyRegistration}
      />
    );
  }

  return (
    <>
      <AppShell
        currentRoute={route}
        onNavigate={navigate}
        user={user}
        onLogout={handleLogout}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenProfile={(edit = false) => {
          setProfileEditMode(edit);
          setProfileOpen(true);
        }}
        activeAlertCount={activeAlertCount}
      >
        {route === 'dashboard' && <DashboardPage onNavigate={navigate} />}
        {route === 'conveyor' && <ConveyorPage onNavigate={navigate} />}
        {route === 'compost' && <CompostPage onNavigate={navigate} />}
        {route === 'monitor' && <MonitorPage onNavigate={navigate} />}
        {route === 'reports' && <ReportsPage onNavigate={navigate} />}
        {route === 'alerts' && (
          <AlertsPage
            alerts={alerts}
            onToggleAlertStatus={handleToggleAlertStatus}
            onNavigate={navigate}
          />
        )}
      </AppShell>

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        user={user}
        onUpdateUser={handleUpdateUser}
        onOpenProfileEditor={() => {
          setProfileEditMode(true);
          setProfileOpen(true);
        }}
      />

      <ProfileModal
        isOpen={profileOpen}
        onClose={() => setProfileOpen(false)}
        user={user}
        onUpdateUser={handleUpdateUser}
        initialEditMode={profileEditMode}
      />
    </>
  );
}
