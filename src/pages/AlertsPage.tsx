import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Info,
  Bell,
  Wifi,
  CheckCircle2,
  ArrowRight,
  Calendar,
  MoreHorizontal,
  Activity,
  Download,
  ChevronRight,
  Clock,
  X,
} from 'lucide-react';
import { DonutChart } from '../components/Charts';
import { ConveyorIcon, SystemHealthIcon } from '../components/ImariIcons';
import { INITIAL_RECENT_ACTIVITY_TABLE } from '../data/imariData';
import { formatMsg, useLanguage } from '../i18n/LanguageContext';
import { AlertRecord, AppRoute } from '../types';

interface AlertsPageProps {
  alerts: AlertRecord[];
  onToggleAlertStatus: (id: string) => void;
  onNavigate: (route: AppRoute) => void;
}

type FilterTab = 'All' | 'Alerts' | 'Warnings' | 'Info' | 'Resolved';

export const AlertsPage: React.FC<AlertsPageProps> = ({
  alerts,
  onToggleAlertStatus,
  onNavigate,
}) => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<FilterTab>('All');
  const [dateRange, setDateRange] = useState('Jun 10, 2025 - Jun 10, 2025');
  const [diagnosticsOpen, setDiagnosticsOpen] = useState(false);
  const [sensorCheckActive, setSensorCheckActive] = useState(false);

  const activeAlertsCount = alerts.filter((a) => a.status === 'Active').length;
  const warningsCount = alerts.filter((a) => a.severity === 'Warning' && a.status === 'Active').length;
  const resolvedCount = alerts.filter((a) => a.status === 'Resolved').length + 4; // matches baseline 5 resolved

  const filteredAlerts = useMemo(() => {
    switch (activeTab) {
      case 'Alerts':
        return alerts.filter((a) => a.status === 'Active');
      case 'Warnings':
        return alerts.filter((a) => a.severity === 'Warning');
      case 'Info':
        return alerts.filter((a) => a.severity === 'Info');
      case 'Resolved':
        return alerts.filter((a) => a.status === 'Resolved');
      default:
        return alerts;
    }
  }, [alerts, activeTab]);

  const tabLabelMap: Record<FilterTab, string> = {
    All: t.alerts.tabs.all,
    Alerts: t.alerts.tabs.alerts,
    Warnings: t.alerts.tabs.warnings,
    Info: t.alerts.tabs.info,
    Resolved: t.alerts.tabs.resolved,
  };

  const translateComponent = (raw: string) => {
    switch (raw) {
      case 'Chamber (CB-024)':
        return t.alerts.componentNames.chamberCb024;
      case 'Moisture Sensor':
        return t.alerts.componentNames.moistureSensor;
      case 'Conveyor':
        return t.alerts.componentNames.conveyor;
      case 'Sorting Arm 2':
        return t.alerts.componentNames.sortingArm2;
      case 'System':
        return t.alerts.componentNames.system;
      case 'Temperature':
        return t.alerts.componentNames.temperature;
      case 'Compost Chamber':
        return t.alerts.componentNames.compostChamber;
      default:
        return raw;
    }
  };

  const handleDownloadAlertReport = () => {
    const headers = [
      t.alerts.colTime,
      t.alerts.colSeverity,
      t.alerts.colComponent,
      t.alerts.colMessage,
      t.alerts.colStatus,
    ];
    const rows = alerts.map((a) => {
      const entry = t.alerts.alertEntries[a.id];
      const msg = entry ? `${entry.title} — ${entry.detail}` : `${a.title} — ${a.detail}`;
      return [
        a.time,
        a.severity === 'Warning' ? t.common.warning : t.common.info,
        translateComponent(a.component),
        msg,
        a.status === 'Active' ? t.common.active : t.common.resolved,
      ];
    });
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'imari-alerts-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Top Mint Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-[linear-gradient(108deg,#EFFAF2_0%,#E7F6EC_52%,#D5EEDE_100%)] border border-[#D7ECDD] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.14)_0%,transparent_68%)]"
        />
        <div className="relative z-10">
          <p className="text-[11px] font-bold tracking-wider text-[#0E7A3A] uppercase">
            {t.alerts.eyebrow}
          </p>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-0.5">{t.alerts.title}</h1>
          <p className="text-xs text-slate-600 mt-0.5">{t.alerts.subtitle}</p>
        </div>

        <div className="relative z-10 bg-white/95 rounded-xl border border-[#CBE9D5] px-4 py-3 flex items-center gap-3 shrink-0 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <CheckCircle2 className="w-5 h-5 text-[#0E7A3A] shrink-0" />
          <div>
            <div className="text-xs font-bold text-slate-900">{t.common.allSystemsNormalTitle}</div>
            <div className="text-[11px] text-slate-500">{t.common.allSystemsNormalDesc}</div>
          </div>
        </div>
      </section>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Main Area */}
        <div className="lg:col-span-8 space-y-5">
          {/* 4 Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-start gap-3">
              <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </span>
              <div>
                <div className="text-xl font-extrabold text-slate-900 tabular-nums">
                  {activeAlertsCount}
                </div>
                <div className="text-[11px] font-medium text-slate-600">
                  {t.alerts.activeAlertsCard}
                </div>
                <div className="text-[10px] text-amber-600 mt-0.5 tabular-nums">
                  &uarr; {formatMsg(t.alerts.since24hTemplate, { count: 2 })}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-start gap-3">
              <span className="w-8 h-8 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center shrink-0">
                <Bell className="w-4 h-4" />
              </span>
              <div>
                <div className="text-xl font-extrabold text-slate-900 tabular-nums">
                  {warningsCount}
                </div>
                <div className="text-[11px] font-medium text-slate-600">
                  {t.alerts.warningsCard}
                </div>
                <div className="text-[10px] text-amber-600 mt-0.5 tabular-nums">
                  &uarr; {formatMsg(t.alerts.since24hTemplate, { count: 1 })}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-start gap-3">
              <span className="w-8 h-8 rounded-xl bg-emerald-50 text-[#0E7A3A] flex items-center justify-center shrink-0">
                <Activity className="w-4 h-4" />
              </span>
              <div>
                <div className="text-xl font-extrabold text-slate-900 tabular-nums">12</div>
                <div className="text-[11px] font-medium text-slate-600">
                  {t.alerts.systemEventsCard}
                </div>
                <div className="text-[10px] text-emerald-700 mt-0.5 tabular-nums">
                  &uarr; {formatMsg(t.alerts.since24hTemplate, { count: 4 })}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-start gap-3">
              <span className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                <Wifi className="w-4 h-4" />
              </span>
              <div>
                <div className="text-xl font-extrabold text-slate-900 tabular-nums">1</div>
                <div className="text-[11px] font-medium text-slate-600">
                  {t.alerts.sensorIssueCard}
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5 tabular-nums">
                  {formatMsg(t.alerts.since24hTemplate, { count: 0 })}
                </div>
              </div>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['All', 'Alerts', 'Warnings', 'Info', 'Resolved'] as FilterTab[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    activeTab === tab
                      ? 'bg-[#0E7A3A] text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {tabLabelMap[tab]}
                </button>
              ))}
            </div>

            <div className="inline-flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-700">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                aria-label="Filter alert date"
                className="bg-transparent font-medium focus:outline-none cursor-pointer"
              >
                <option value="Jun 10, 2025 - Jun 10, 2025">Jun 10, 2025 - Jun 10, 2025</option>
                <option value="Jun 1, 2025 - Jun 10, 2025">Jun 1, 2025 - Jun 10, 2025</option>
              </select>
            </div>
          </div>

          {/* Active Alerts Table */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <h2 className="text-sm font-bold text-slate-900">
                  {t.alerts.activeAlertsTableTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('All')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E7A3A] hover:underline cursor-pointer"
              >
                <span>{t.common.viewAll}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-400">
                    <th className="py-2 pr-3">{t.alerts.colTime}</th>
                    <th className="py-2 px-3">{t.alerts.colSeverity}</th>
                    <th className="py-2 px-3">{t.alerts.colComponent}</th>
                    <th className="py-2 px-3">{t.alerts.colMessage}</th>
                    <th className="py-2 px-3 text-right">{t.alerts.colStatus}</th>
                    <th className="py-2 pl-2 text-right">{t.alerts.colAction}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAlerts.map((alert) => {
                    const entry = t.alerts.alertEntries[alert.id];
                    return (
                      <tr key={alert.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 pr-3 text-slate-500 tabular-nums whitespace-nowrap">
                          {alert.time}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px] font-semibold ${
                              alert.severity === 'Warning'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-emerald-50 text-[#0E7A3A]'
                            }`}
                          >
                            {alert.severity === 'Warning' ? (
                              <AlertTriangle className="w-3 h-3" />
                            ) : (
                              <Info className="w-3 h-3" />
                            )}
                            {alert.severity === 'Warning' ? t.common.warning : t.common.info}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-800 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5">
                            {alert.component === 'Conveyor' && (
                              <ConveyorIcon className="w-3.5 h-3.5 text-[#0E7A3A] shrink-0" />
                            )}
                            <span>{translateComponent(alert.component)}</span>
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-semibold text-slate-900">
                            {entry ? entry.title : alert.title}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {entry ? entry.detail : alert.detail}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold ${
                              alert.status === 'Active'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-emerald-50 text-[#0E7A3A]'
                            }`}
                          >
                            {alert.status === 'Active' ? t.common.active : t.common.resolved}
                          </span>
                        </td>
                        <td className="py-3 pl-2 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onToggleAlertStatus(alert.id)}
                            title={
                              alert.status === 'Active' ? t.alerts.resolveBtn : t.alerts.reopenBtn
                            }
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-[11px] font-medium text-slate-600 cursor-pointer"
                          >
                            <span>
                              {alert.status === 'Active' ? t.alerts.resolveBtn : t.alerts.reopenBtn}
                            </span>
                            <MoreHorizontal className="w-3 h-3" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredAlerts.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-6 text-center text-slate-500">
                        {t.alerts.noMatchingAlerts}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Recent Activity Table */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#0E7A3A]" />
                <h2 className="text-sm font-bold text-slate-900">{t.alerts.recentActivityTitle}</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('monitor')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E7A3A] hover:underline cursor-pointer"
              >
                <span>{t.common.viewAll}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-400">
                    <th className="py-2 pr-3">{t.alerts.colTime}</th>
                    <th className="py-2 px-3">{t.alerts.colEvent}</th>
                    <th className="py-2 px-3">{t.alerts.colComponent}</th>
                    <th className="py-2 px-3">{t.alerts.colDetails}</th>
                    <th className="py-2 pl-3 text-right">{t.alerts.colStatus}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {INITIAL_RECENT_ACTIVITY_TABLE.map((row) => {
                    const entry = t.alerts.activityEntries[row.id];
                    return (
                      <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-2.5 pr-3 text-slate-500 tabular-nums whitespace-nowrap">
                          {row.time}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-slate-900">
                          {entry ? entry.event : row.event}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600">
                          <span className="inline-flex items-center gap-1.5">
                            {row.component === 'Conveyor' && (
                              <ConveyorIcon className="w-3.5 h-3.5 text-[#0E7A3A] shrink-0" />
                            )}
                            <span>{translateComponent(row.component)}</span>
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 tabular-nums">
                          {entry ? entry.details : row.details}
                        </td>
                        <td className="py-2.5 pl-3 text-right">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold ${
                              row.status === 'Success'
                                ? 'bg-emerald-50 text-[#0E7A3A]'
                                : 'bg-sky-50 text-sky-700'
                            }`}
                          >
                            {row.status === 'Success' ? t.common.success : t.common.info}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right Side Column */}
        <div className="lg:col-span-4 space-y-5">
          {/* Alert by Component */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-5">
            <h2 className="text-sm font-bold text-slate-900 mb-4">
              {t.alerts.alertByComponentTitle}
            </h2>
            <div className="flex items-center gap-5">
              <DonutChart
                size={104}
                strokeWidth={12}
                centerPrimary={String(alerts.length)}
                centerSecondary={t.alerts.activeCenterLabel}
                segments={[
                  { label: t.alerts.componentNames.conveyor, value: 2, color: '#0E7A3A' },
                  { label: t.alerts.componentNames.chamber, value: 1, color: '#D97706' },
                  { label: t.alerts.componentNames.sortingArms, value: 1, color: '#F59E0B' },
                  { label: t.alerts.componentNames.sensors, value: 1, color: '#2563EB' },
                ]}
              />

              <div className="flex-1 space-y-2 text-xs">
                {[
                  {
                    key: 'conveyor',
                    label: t.alerts.componentNames.conveyor,
                    count: 2,
                    dot: 'bg-[#0E7A3A]',
                  },
                  {
                    key: 'chamber',
                    label: t.alerts.componentNames.chamber,
                    count: 1,
                    dot: 'bg-amber-600',
                  },
                  {
                    key: 'sortingArms',
                    label: t.alerts.componentNames.sortingArms,
                    count: 1,
                    dot: 'bg-amber-400',
                  },
                  {
                    key: 'sensors',
                    label: t.alerts.componentNames.sensors,
                    count: 1,
                    dot: 'bg-sky-600',
                  },
                ].map((c) => (
                  <div key={c.key} className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-slate-600">
                      <span className={`w-2 h-2 rounded-full ${c.dot}`} />
                      {c.key === 'conveyor' && (
                        <ConveyorIcon className="w-3.5 h-3.5 text-[#0E7A3A] shrink-0" />
                      )}
                      {c.label}
                    </span>
                    <span className="font-bold text-slate-900 tabular-nums">{c.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Alerts by Severity */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">{t.alerts.alertsBySeverityTitle}</h2>
            <div className="space-y-3 text-xs">
              {[
                {
                  label: t.alerts.highLabel,
                  count: 0,
                  width: '0%',
                  barColor: 'bg-rose-500',
                  textColor: 'text-rose-600',
                },
                {
                  label: t.common.warning,
                  count: 3,
                  width: '60%',
                  barColor: 'bg-amber-500',
                  textColor: 'text-amber-600',
                },
                {
                  label: t.common.info,
                  count: 1,
                  width: '25%',
                  barColor: 'bg-[#0E7A3A]',
                  textColor: 'text-[#0E7A3A]',
                },
                {
                  label: t.common.resolved,
                  count: resolvedCount,
                  width: '85%',
                  barColor: 'bg-slate-400',
                  textColor: 'text-slate-600',
                },
              ].map((s) => (
                <div key={s.label} className="grid grid-cols-12 items-center gap-2">
                  <span className={`col-span-4 font-medium ${s.textColor}`}>{s.label}</span>
                  <div className="col-span-6 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className={`h-full rounded-full ${s.barColor}`} style={{ width: s.width }} />
                  </div>
                  <span className="col-span-2 text-right font-bold text-slate-900 tabular-nums">
                    {s.count}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* System Health */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-5">
            <div className="flex items-center gap-2.5 mb-3">
              <SystemHealthIcon sizeClass="w-8 h-8" />
              <h2 className="text-sm font-bold text-slate-900">{t.alerts.systemHealthTitle}</h2>
            </div>
            <div className="flex items-start gap-3">
              <span className="w-9 h-9 rounded-full bg-[#0E7A3A] text-white flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </span>
              <div>
                <div className="text-[11px] text-slate-400">{t.alerts.overallStatus}</div>
                <div className="text-base font-extrabold text-slate-900">{t.common.healthy}</div>
                <p className="text-xs text-slate-500 mt-0.5">{t.dashboard.allFunctionsNormal}</p>
              </div>
            </div>
          </section>

          {/* Quick Actions */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-2.5">
            <h2 className="text-sm font-bold text-slate-900 mb-2">{t.alerts.quickActionsTitle}</h2>

            <button
              type="button"
              onClick={() => setDiagnosticsOpen(true)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-xs font-semibold text-slate-700 flex items-center justify-between transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Activity className="w-3.5 h-3.5 text-[#0E7A3A]" />
                {t.alerts.viewDiagnostics}
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={() => {
                setSensorCheckActive(true);
                setTimeout(() => setSensorCheckActive(false), 3500);
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-xs font-semibold text-slate-700 flex items-center justify-between transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Wifi className="w-3.5 h-3.5 text-[#0E7A3A]" />
                {t.alerts.checkSensorStatus}
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={handleDownloadAlertReport}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-xs font-semibold text-slate-700 flex items-center justify-between transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Download className="w-3.5 h-3.5 text-[#0E7A3A]" />
                {t.alerts.downloadAlertReport}
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {sensorCheckActive && (
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-[11px] font-medium text-emerald-800">
                {t.alerts.sensorCheckFeedback}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* System Diagnostics Modal */}
      {diagnosticsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                {t.alerts.diagnosticsModalTitle}
              </h3>
              <button
                type="button"
                onClick={() => setDiagnosticsOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs">
              {t.alerts.diagnosticsItems.map((d) => (
                <div
                  key={d.name}
                  className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5"
                >
                  <span className="font-semibold text-slate-800">{d.name}</span>
                  <span className="text-emerald-700 font-medium">{d.status}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setDiagnosticsOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#0E7A3A] text-white text-xs font-semibold cursor-pointer"
              >
                {t.common.done}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
