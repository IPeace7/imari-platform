import { useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { SettingsModal } from './components/SettingsModal';
import { ASSETS, INITIAL_ALERTS_TABLE } from './data/imariData';
import { AlertsPage } from './pages/AlertsPage';
import { AuthPage } from './pages/AuthPage';
import { CompostPage } from './pages/CompostPage';
import { ConveyorPage } from './pages/ConveyorPage';
import { DashboardPage } from './pages/DashboardPage';
import { LandingPage } from './pages/LandingPage';
import { MonitorPage } from './pages/MonitorPage';
import { RecoveryPage } from './pages/RecoveryPage';
import { ReportsPage } from './pages/ReportsPage';
import {
  authApi,
  AuthSession,
  MeDto,
  refreshSession,
  setUnauthorizedHandler,
} from './lib/api';
import { AlertRecord, AppRoute, UserProfile } from './types';

const VALID_ROUTES: AppRoute[] = [
  'landing',
  'login',
  'signup',
  'forgot-password',
  'reset-password',
  'verify-email',
  'dashboard',
  'conveyor',
  'compost',
  'monitor',
  'reports',
  'alerts',
];

const PUBLIC_ROUTES: AppRoute[] = [
  'landing',
  'login',
  'signup',
  'forgot-password',
  'reset-password',
  'verify-email',
];

const DEFAULT_USER: UserProfile = {
  name: '',
  email: '',
  role: 'Operator',
  facility: 'IMARI Facility',
  avatarUrl: ASSETS.userAvatar,
};

interface HashState {
  route: AppRoute;
  params: URLSearchParams;
}

function readHash(): HashState {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const [path, query] = raw.split('?');
  const route = VALID_ROUTES.includes(path.toLowerCase() as AppRoute)
    ? (path.toLowerCase() as AppRoute)
    : 'landing';
  return { route, params: new URLSearchParams(query ?? '') };
}

function toProfile(me: MeDto | AuthSession['user']): UserProfile {
  return {
    ...DEFAULT_USER,
    name: me.fullName,
    email: me.email,
    role: me.role === 'admin' ? 'Administrator' : 'Operator',
  };
}

type SessionState = 'checking' | 'out' | 'in';

export default function App() {
  const [hash, setHash] = useState<HashState>(() => readHash());
  const [session, setSession] = useState<SessionState>('checking');
  const [user, setUser] = useState<UserProfile>(DEFAULT_USER);
  const [alerts, setAlerts] = useState<AlertRecord[]>(INITIAL_ALERTS_TABLE);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const { route, params } = hash;

  useEffect(() => {
    const onHashChange = () => setHash(readHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Restore the session once on load: the imari_rt cookie may still be valid,
  // in which case /auth/refresh hands us a fresh access token.
  useEffect(() => {
    let cancelled = false;
    setUnauthorizedHandler(() => {
      if (!cancelled) {
        setSession('out');
        setUser(DEFAULT_USER);
      }
    });
    (async () => {
      const ok = await refreshSession();
      if (!ok) {
        if (!cancelled) setSession('out');
        return;
      }
      try {
        const me = await authApi.me();
        if (!cancelled) {
          setUser(toProfile(me));
          setSession('in');
        }
      } catch {
        if (!cancelled) setSession('out');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const navigate = (nextRoute: AppRoute) => {
    setHash({ route: nextRoute, params: new URLSearchParams() });
    window.location.hash = nextRoute === 'landing' ? '' : `#/${nextRoute}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuthSuccess = (auth: AuthSession) => {
    setUser(toProfile(auth.user));
    setSession('in');
    navigate('dashboard');
  };

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {
      // session is gone either way
    }
    setSession('out');
    setUser(DEFAULT_USER);
    navigate('login');
  };

  const handleUpdateUser = (updated: UserProfile) => {
    setUser(updated);
  };

  const handleToggleAlertStatus = (id: string) => {
    setAlerts((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, status: a.status === 'Active' ? 'Resolved' : 'Active' } : a
      )
    );
  };

  // Signed-in users landing on auth/public pages go to the dashboard.
  useEffect(() => {
    if (
      session === 'in' &&
      PUBLIC_ROUTES.includes(route)
    ) {
      navigate('dashboard');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, route]);

  const activeAlertCount = alerts.filter((a) => a.status === 'Active').length;

  const authenticated = session === 'in';
  const isPublicRoute = PUBLIC_ROUTES.includes(route);

  // Only protected routes wait for the session check — public pages render
  // immediately and the background refresh redirects to dashboard if the
  // cookie is still valid.
  if (session === 'checking' && !isPublicRoute) {
    return (
      <div className="min-h-screen w-full bg-white flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#15803D] border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!authenticated && PUBLIC_ROUTES.includes(route)) {
    if (route === 'forgot-password' || route === 'reset-password' || route === 'verify-email') {
      return (
        <RecoveryPage
          mode={route}
          token={params.get('token') ?? undefined}
          onNavigate={navigate}
        />
      );
    }
    if (route === 'landing') {
      return <LandingPage onNavigate={navigate} isAuthenticated={false} />;
    }
    return (
      <AuthPage
        mode={route === 'signup' ? 'signup' : 'login'}
        onSwitchMode={(m) => navigate(m)}
        onSuccessAuth={handleAuthSuccess}
        onNavigate={navigate}
        initialError={params.get('error') ?? undefined}
      />
    );
  }

  if (authenticated && PUBLIC_ROUTES.includes(route)) {
    return null; // redirect effect above will navigate to dashboard
  }

  if (!authenticated) {
    // Protected route while signed out → show login.
    return (
      <AuthPage
        mode="login"
        onSwitchMode={(m) => navigate(m)}
        onSuccessAuth={handleAuthSuccess}
        onNavigate={navigate}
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
      />
    </>
  );
}
