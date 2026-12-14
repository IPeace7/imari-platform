import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Home,
  FileEdit,
  Bell,
  Settings,
  LogOut,
  Search,
  ChevronDown,
  Menu,
  X,
  ExternalLink,
  User as UserIcon,
} from 'lucide-react';
import { ImariLogo } from './ImariLogo';
import { CompostBinIcon, ConveyorIcon, MonitorRingIcon } from './ImariIcons';
import { AppRoute, UserProfile } from '../types';
import { DASHBOARD_ALERTS } from '../data/imariData';

interface AppShellProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  user: UserProfile;
  onLogout: () => void;
  onOpenSettings: () => void;
  onOpenProfile: (editMode?: boolean) => void;
  activeAlertCount: number;
  children: React.ReactNode;
}

const NAV_ITEMS: {
  id: AppRoute;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'conveyor', label: 'Conveyor', icon: ConveyorIcon },
  { id: 'compost', label: 'Compost', icon: CompostBinIcon },
  { id: 'monitor', label: 'Monitor', icon: MonitorRingIcon },
  { id: 'reports', label: 'Report', icon: FileEdit },
  { id: 'alerts', label: 'Alerts', icon: Bell },
];

interface SearchEntry {
  id: string;
  label: string;
  sub: string;
  category: 'Module' | 'Batch' | 'Hardware' | 'Account';
  keywords: string;
  action: 'route' | 'profile' | 'settings';
  route?: AppRoute;
}

const GLOBAL_SEARCH_INDEX: SearchEntry[] = [
  {
    id: 's-dashboard',
    label: 'Dashboard Overview',
    sub: 'Compost production (90 kg), System Status & Batch IM-024',
    category: 'Module',
    keywords: 'home overview production efficiency 842 kg 3.2 tons',
    action: 'route',
    route: 'dashboard',
  },
  {
    id: 's-conveyor',
    label: 'Automated Waste Sorting (Conveyor)',
    sub: 'Conveyor 1.2 m/s, Sorting Arms 1–3, selective arm controls',
    category: 'Module',
    keywords: 'conveyor sorting arm 1 arm 2 arm 3 organic plastic metal start pause stop',
    action: 'route',
    route: 'conveyor',
  },
  {
    id: 's-compost',
    label: 'Composting System (Batch CB-024)',
    sub: 'Thermophilic Phase · 56.8°C · 62% Moisture · 78% Oxygen',
    category: 'Module',
    keywords: 'compost temperature moisture oxygen decomposition chamber capacity watering aeration',
    action: 'route',
    route: 'compost',
  },
  {
    id: 's-monitor',
    label: 'Live System Overview (Monitor)',
    sub: 'Environmental trends, 12/12 sensors & System Health',
    category: 'Module',
    keywords: 'monitor live telemetry system health sensors trends oxygen',
    action: 'route',
    route: 'monitor',
  },
  {
    id: 's-reports',
    label: 'System Reports & Analytics',
    sub: '12,480 kg processed · Batch CB-021 to CB-024 · CSV Export',
    category: 'Module',
    keywords: 'reports analytics export csv performance environmental impact',
    action: 'route',
    route: 'reports',
  },
  {
    id: 's-alerts',
    label: 'System Alerts & Notifications',
    sub: 'Chamber temperature warnings, sensor diagnostics & history',
    category: 'Module',
    keywords: 'alerts notifications warnings resolved diagnostics',
    action: 'route',
    route: 'alerts',
  },
  {
    id: 's-batch-im024',
    label: 'Batch IM-024 · Organic Compost',
    sub: '78% complete · Active monitoring cycle in Dashboard',
    category: 'Batch',
    keywords: 'im-024 im024 organic compost batch progress 78%',
    action: 'route',
    route: 'dashboard',
  },
  {
    id: 's-batch-cb024',
    label: 'Batch CB-024 · Chamber Cycle',
    sub: '620 kg input · Day 9 of 14 · Thermophilic stage',
    category: 'Batch',
    keywords: 'cb-024 cb024 cb-023 cb-022 cb-021 chamber batch',
    action: 'route',
    route: 'compost',
  },
  {
    id: 's-arms',
    label: 'Sorting Arms 1–3 Controls',
    sub: 'Organic (Arm 1), Plastic (Arm 2), Metal (Arm 3)',
    category: 'Hardware',
    keywords: 'arm 1 arm 2 arm 3 organic waste plastic waste metal waste actuator',
    action: 'route',
    route: 'conveyor',
  },
  {
    id: 's-sensors',
    label: 'Chamber Moisture & Temperature Probes',
    sub: 'Real-time environmental sensor readings & calibration',
    category: 'Hardware',
    keywords: 'temperature moisture humidity oxygen sensor probe ph',
    action: 'route',
    route: 'monitor',
  },
  {
    id: 's-profile',
    label: 'My Profile & Account Photo',
    sub: 'View or edit operator name, facility & profile photograph',
    category: 'Account',
    keywords: 'profile account avatar photo name email edit user company',
    action: 'profile',
  },
  {
    id: 's-settings',
    label: 'System & Threshold Settings',
    sub: 'Chamber max temperature, min moisture & notifications',
    category: 'Account',
    keywords: 'settings preferences thresholds automation',
    action: 'settings',
  },
];

export const AppShell: React.FC<AppShellProps> = ({
  currentRoute,
  onNavigate,
  user,
  onLogout,
  onOpenSettings,
  onOpenProfile,
  activeAlertCount,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [activeSearchIndex, setActiveSearchIndex] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return GLOBAL_SEARCH_INDEX.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.sub.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  useEffect(() => {
    setActiveSearchIndex(0);
  }, [searchQuery]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const executeSearchEntry = (entry: SearchEntry) => {
    if (entry.action === 'route' && entry.route) {
      onNavigate(entry.route);
    } else if (entry.action === 'profile') {
      onOpenProfile(false);
    } else if (entry.action === 'settings') {
      onOpenSettings();
    }
    setSearchQuery('');
    setSearchFocused(false);
    setActiveSearchIndex(0);
    searchInputRef.current?.blur();
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200/75 w-[224px] shrink-0 select-none">
      {/* Brand Logo */}
      <div className="px-6 pt-5 pb-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            onNavigate('dashboard');
            setMobileMenuOpen(false);
          }}
          className="cursor-pointer focus:outline-none"
          aria-label="IMARI Dashboard"
        >
          <ImariLogo className="h-8" />
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
          aria-label="Close navigation"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Main Navigation Links matching image_1141a09c.png */}
      <nav className="flex-1 space-y-1.5" aria-label="Workspace navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = currentRoute === item.id;
          return (
            <div key={item.id} className="relative px-3.5">
              {/* Functional left-edge active highlight bar matching screenshot */}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-[4px] h-7 rounded-r-full bg-[#0E7A3A]"
                />
              )}
              <button
                type="button"
                onClick={() => {
                  onNavigate(item.id);
                  setMobileMenuOpen(false);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-[13.5px] transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-gradient-to-r from-[#0E833F] to-[#0B6A31] text-white font-semibold shadow-[0_4px_12px_rgba(14,122,58,0.26)]'
                    : 'text-slate-600 font-medium hover:bg-slate-100/85 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 ${
                      isActive ? 'text-white' : 'text-slate-600'
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
              </button>
            </div>
          );
        })}
      </nav>

      {/* Bottom Settings & Logout */}
      <div className="px-3.5 pb-5 pt-3 border-t border-slate-100 space-y-1">
        <button
          type="button"
          onClick={() => {
            onOpenSettings();
            setMobileMenuOpen(false);
          }}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-[13.5px] font-medium text-slate-600 hover:bg-slate-100/85 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <Settings className="w-[18px] h-[18px] text-slate-600" />
          <span>Settings</span>
        </button>
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-[13.5px] font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
        >
          <LogOut className="w-[18px] h-[18px]" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F9F8] text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block sticky top-0 h-screen">{SidebarContent}</aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 h-full">{SidebarContent}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Shared Consistent Top Bar across all pages matching image_f64886d1.png */}
        <header className="sticky top-0 z-20 h-[68px] bg-[#F7F9F8]/95 backdrop-blur-sm border-b border-slate-200/70 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-[360px] relative">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-white cursor-pointer shrink-0"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Redesigned Elevated White Search Bar matching image_f64886d1.png */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown' && searchResults.length > 0) {
                    e.preventDefault();
                    setActiveSearchIndex((i) => (i + 1) % searchResults.length);
                  } else if (e.key === 'ArrowUp' && searchResults.length > 0) {
                    e.preventDefault();
                    setActiveSearchIndex((i) => (i - 1 + searchResults.length) % searchResults.length);
                  } else if (e.key === 'Enter' && searchResults.length > 0) {
                    e.preventDefault();
                    executeSearchEntry(searchResults[activeSearchIndex] ?? searchResults[0]);
                  } else if (e.key === 'Escape') {
                    setSearchFocused(false);
                    searchInputRef.current?.blur();
                  }
                }}
                placeholder="Search anything..."
                aria-label="Search across IMARI modules"
                className="w-full h-10 pl-10 pr-8 rounded-xl bg-white border border-slate-200/75 shadow-[0_2px_8px_rgba(15,23,42,0.06)] text-xs sm:text-[13px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#0E7A3A] focus:ring-2 focus:ring-emerald-600/10 transition-all"
              />
              {searchQuery.trim().length > 0 && (
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setSearchQuery('');
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-600 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              {searchFocused && searchQuery.trim().length > 0 && (
                <div
                  role="listbox"
                  aria-label="Search suggestions"
                  className="absolute left-0 right-0 top-12 bg-white rounded-xl border border-slate-200 shadow-xl py-1.5 z-30 max-h-80 overflow-y-auto"
                >
                  {searchResults.length > 0 ? (
                    searchResults.map((res, idx) => (
                      <button
                        key={res.id}
                        type="button"
                        onMouseEnter={() => setActiveSearchIndex(idx)}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          executeSearchEntry(res);
                        }}
                        className={`w-full text-left px-3.5 py-2.5 transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                          idx === activeSearchIndex ? 'bg-[#EFFAF3]' : 'hover:bg-[#EFFAF3]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-900 truncate">{res.label}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5 truncate">{res.sub}</div>
                        </div>
                        <span className="shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-emerald-50 text-[#0E7A3A]">
                          {res.category}
                        </span>
                      </button>
                    ))
                  ) : (
                    <div className="px-3.5 py-2.5 text-xs text-slate-500">
                      No matching modules for &ldquo;{searchQuery}&rdquo;
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            {/* System online indicator */}
            <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-700">
              <span className="w-2 h-2 rounded-full bg-[#0E7A3A]" aria-hidden="true" />
              <span className="whitespace-nowrap">System online</span>
            </div>

            {/* Notifications popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setProfileOpen(false);
                }}
                className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="w-[18px] h-[18px]" />
                {activeAlertCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#0E7A3A] ring-2 ring-white" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-xl bg-white border border-slate-200 shadow-lg p-3 z-30">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                    <span className="text-xs font-bold text-slate-800">Notifications</span>
                    <button
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        onNavigate('alerts');
                      }}
                      className="text-[11px] font-semibold text-emerald-700 hover:underline cursor-pointer"
                    >
                      View all
                    </button>
                  </div>
                  <div className="space-y-2">
                    {DASHBOARD_ALERTS.map((a) => (
                      <div key={a.id} className="text-xs p-2 rounded-lg bg-slate-50/80">
                        <div className="font-semibold text-slate-800">{a.title}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {a.subtitle} &middot; {a.ago}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User Avatar Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((prev) => !prev);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 p-1 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Account menu"
              >
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="w-8 h-8 rounded-full object-cover border border-slate-200"
                />
                <ChevronDown className="w-3.5 h-3.5 text-slate-500 hidden sm:block" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-xl bg-white border border-slate-200 shadow-lg py-2 z-30">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onOpenProfile(false);
                    }}
                    className="w-full text-left px-3.5 py-2.5 border-b border-slate-100 hover:bg-slate-50/80 transition-colors cursor-pointer flex items-center gap-2.5"
                  >
                    <img
                      src={user.avatarUrl}
                      alt={user.name}
                      className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">{user.name}</div>
                      <div className="text-[11px] text-slate-500 truncate">{user.email}</div>
                      <div className="text-[10.5px] text-emerald-700 font-medium truncate">
                        {user.facility}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onOpenProfile(true);
                    }}
                    className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#0E7A3A] hover:bg-emerald-50/70 cursor-pointer"
                  >
                    <UserIcon className="w-3.5 h-3.5" />
                    <span>View / Edit Profile</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onNavigate('landing');
                    }}
                    className="w-full flex items-center justify-between px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <span>Public Landing Page</span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onOpenSettings();
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    System Settings
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onLogout();
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Viewport */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
