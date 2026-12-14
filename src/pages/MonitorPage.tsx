import React, { useState } from 'react';
import {
  Activity,
  Radio,
  Cpu,
  Recycle,
  Wifi,
  CheckCircle2,
  ArrowRight,
  Thermometer,
  Droplets,
  Wind,
  AlertTriangle,
  Clock,
} from 'lucide-react';
import { DonutChart, SmoothAreaLineChart } from '../components/Charts';
import { ConveyorIcon, SystemHealthIcon } from '../components/ImariIcons';
import { MONITOR_TRENDS } from '../data/imariData';
import { formatMsg, useLanguage } from '../i18n/LanguageContext';
import { AppRoute } from '../types';

interface MonitorPageProps {
  onNavigate: (route: AppRoute) => void;
}

type MetricTab = keyof typeof MONITOR_TRENDS;
type TimeframeKey = 'Last 24h' | '7 days' | '30 days';

export const MonitorPage: React.FC<MonitorPageProps> = ({ onNavigate }) => {
  const { t } = useLanguage();
  const [metricTab, setMetricTab] = useState<MetricTab>('Temperature');
  const [timeframe, setTimeframe] = useState<TimeframeKey>('Last 24h');

  const currentMetric = MONITOR_TRENDS[metricTab];
  const currentSeries = currentMetric[timeframe];

  const yBounds =
    metricTab === 'Temperature'
      ? { min: 40, max: 90, ticks: [40, 50, 60, 70, 80, 90] }
      : metricTab === 'Moisture'
      ? { min: 40, max: 80, ticks: [40, 50, 60, 70, 80] }
      : { min: 15, max: 25, ticks: [15, 17, 19, 21, 23, 25] };

  const metricLabelMap: Record<MetricTab, string> = {
    Temperature: t.common.temperature,
    Moisture: t.common.moisture,
    Oxygen: t.common.oxygen,
  };

  const timeframeLabelMap: Record<TimeframeKey, string> = {
    'Last 24h': t.monitor.last24h,
    '7 days': t.monitor.days7,
    '30 days': t.monitor.days30,
  };

  const chartLabels =
    timeframe === '7 days'
      ? t.dashboard.daysShort
      : timeframe === '30 days'
      ? t.dashboard.weeksShort
      : currentSeries.labels;

  const updated1042 = formatMsg(t.monitor.updatedTemplate, { time: '10:42 AM' });

  const recentRows = [
    { time: '10:32 AM', text: t.monitor.recentRows[0], badge: t.common.success, isSuccess: true },
    { time: '09:17 AM', text: t.monitor.recentRows[1], badge: t.common.info, isSuccess: false },
    { time: '08:30 AM', text: t.monitor.recentRows[2], badge: t.common.event, isSuccess: false },
    { time: '08:15 AM', text: t.monitor.recentRows[3], badge: t.common.info, isSuccess: false },
  ];

  const alertRows = [
    { text: t.monitor.alertRows[0], time: '10:28 AM', level: 'high' },
    { text: t.monitor.alertRows[1], time: '09:15 AM', level: 'warn' },
    { text: t.monitor.alertRows[2], time: '08:50 AM', level: 'info' },
    { text: t.monitor.alertRows[3], time: '08:32 AM', level: 'info' },
  ];

  return (
    <div className="space-y-5">
      {/* Top Overview Banner + Healthy Box */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section className="relative overflow-hidden lg:col-span-9 rounded-2xl bg-[linear-gradient(108deg,#EFFAF2_0%,#E7F6EC_52%,#D5EEDE_100%)] border border-[#D7ECDD] p-5 flex flex-col justify-between gap-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.14)_0%,transparent_68%)]"
          />
          <div className="relative z-10 flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold tracking-wider text-[#0E7A3A] uppercase">
                {t.monitor.eyebrow}
              </p>
              <h1 className="text-2xl font-extrabold text-slate-900 mt-0.5">{t.monitor.title}</h1>
              <p className="text-xs text-slate-600 mt-0.5">{t.monitor.subtitle}</p>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-600">
              <span className="inline-flex items-center gap-1.5 bg-white/90 border border-emerald-100 px-2.5 py-1 rounded-lg tabular-nums">
                <Clock className="w-3 h-3 text-slate-400" />
                Tue, 10 Jun 2025 &middot; 10:42 AM
              </span>
              <span className="px-2 py-1 rounded-lg bg-emerald-100/80 text-emerald-800 font-semibold">
                {t.monitor.demoDataBadge}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {[
              {
                label: t.common.system,
                value: t.common.online,
                sub: t.monitor.allActive,
                icon: Activity,
              },
              {
                label: t.common.conveyor,
                value: t.common.running,
                sub: '1.2 m/s',
                icon: ConveyorIcon,
              },
              {
                label: t.common.compostChamber,
                value: t.common.active,
                sub: 'CB-024',
                icon: Recycle,
              },
              {
                label: t.monitor.activeAlerts,
                value: '0',
                sub: t.monitor.allClear,
                icon: AlertTriangle,
                muted: true,
              },
              {
                label: t.common.sensors,
                value: t.monitor.allConnected,
                sub: t.monitor.online12,
                icon: Wifi,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="bg-white/95 rounded-xl border border-emerald-100 px-3 py-2 flex items-center gap-2.5"
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      item.muted ? 'text-rose-500' : 'text-[#0E7A3A]'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="text-[10px] text-slate-400 truncate">{item.label}</div>
                    <div className="text-xs font-bold text-slate-900 truncate">{item.value}</div>
                    <div className="text-[10px] text-slate-500 truncate">{item.sub}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-3 rounded-2xl bg-[#E9F7EE] border border-[#CBE9D5] p-5 flex flex-col justify-center gap-2 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-[#0E7A3A] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-bold text-slate-900">{t.common.allSystemsNormalTitle}</h2>
              <p className="text-xs text-slate-600 mt-1">{t.common.allSystemsNormalDesc}</p>
            </div>
          </div>
        </section>
      </div>

      {/* 5-Column Live Telemetry Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        {[
          {
            label: t.monitor.conveyorSpeed,
            value: '1.2 m/s',
            badge: t.common.normal,
            updated: updated1042,
            icon: ConveyorIcon,
          },
          {
            label: t.monitor.entrySensor,
            value: t.monitor.objectDetected,
            badge: t.common.normal,
            updated: updated1042,
            icon: Radio,
          },
          {
            label: t.common.sortingArms,
            value: t.monitor.tracked3,
            badge: t.monitor.allReady,
            updated: updated1042,
            icon: Cpu,
          },
          {
            label: t.common.compostChamber,
            value: 'CB-024',
            badge: t.common.active,
            updated: updated1042,
            icon: Recycle,
          },
          {
            label: t.monitor.systemSensors,
            value: t.monitor.connected12,
            badge: t.common.normal,
            updated: updated1042,
            icon: Wifi,
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-2"
            >
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="w-6 h-6 rounded-lg bg-emerald-50 text-[#0E7A3A] flex items-center justify-center">
                  <Icon className="w-3.5 h-3.5" />
                </span>
                <span>{card.label}</span>
              </div>
              <div className="text-lg font-extrabold text-slate-900 tabular-nums">{card.value}</div>
              <div className="flex items-center justify-between text-[10.5px]">
                <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-[#0E7A3A] font-semibold">
                  {card.badge}
                </span>
                <span className="text-slate-400 tabular-nums">{card.updated}</span>
              </div>
            </div>
          );
        })}
      </section>

      {/* Main Split: Environmental Trends & Compost Chamber (Left) + Conveyor & System Health (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 space-y-5">
          {/* Environmental Trends */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#0E7A3A]" />
                <h2 className="text-sm font-bold text-slate-900">
                  {t.monitor.environmentalTrends}
                </h2>
              </div>

              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 border border-slate-200/70">
                {(['Last 24h', '7 days', '30 days'] as TimeframeKey[]).map((tf) => (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => setTimeframe(tf)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      timeframe === tf
                        ? 'bg-[#0E7A3A] text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {timeframeLabelMap[tf]}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-5 border-b border-slate-100 pb-2.5 mb-4 text-xs">
              {(['Temperature', 'Moisture', 'Oxygen'] as MetricTab[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setMetricTab(tab)}
                  className={`pb-1 font-semibold border-b-2 transition-colors cursor-pointer ${
                    metricTab === tab
                      ? 'border-[#0E7A3A] text-[#0E7A3A]'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {metricLabelMap[tab]} ({MONITOR_TRENDS[tab].unit})
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              <div className="md:col-span-8">
                <SmoothAreaLineChart
                  labels={chartLabels}
                  series={[
                    {
                      name: metricLabelMap[metricTab],
                      color: '#0E7A3A',
                      values: currentSeries.values,
                    },
                  ]}
                  height={210}
                  yMin={yBounds.min}
                  yMax={yBounds.max}
                  yTicks={yBounds.ticks}
                  unit={currentMetric.unit}
                  pinnedTooltip={{
                    index: currentSeries.highlightIndex,
                    time: currentSeries.highlightTime,
                    valueText: currentSeries.highlightValue,
                  }}
                />
              </div>

              <div className="md:col-span-4 space-y-2.5">
                <div className="text-xs font-bold text-slate-800 mb-1">
                  {t.monitor.latestReadings}
                </div>
                {[
                  { label: t.common.temperature, val: '56.8°C', time: '10:42 AM', icon: Thermometer },
                  { label: t.common.moisture, val: '62%', time: '10:42 AM', icon: Droplets },
                  { label: t.common.oxygen, val: '19.5%', time: '10:41 AM', icon: Wind },
                  { label: t.monitor.chamberFillLevel, val: '68%', time: '10:40 AM', icon: Recycle },
                ].map((r) => {
                  const Icon = r.icon;
                  return (
                    <div
                      key={r.label}
                      className="rounded-xl bg-slate-50/90 border border-slate-100 px-3 py-2 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <Icon className="w-3.5 h-3.5 text-[#0E7A3A]" />
                        <div>
                          <div className="text-[11px] text-slate-500">{r.label}</div>
                          <div className="text-xs font-bold text-slate-900 tabular-nums">
                            {r.val}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="inline-block px-1.5 py-0.5 rounded bg-emerald-50 text-[#0E7A3A] text-[10px] font-semibold">
                          {t.common.normal}
                        </span>
                        <div className="text-[10px] text-slate-400 tabular-nums mt-0.5">
                          {r.time}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Compost Chamber Monitoring */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Recycle className="w-4 h-4 text-[#0E7A3A]" />
                <h2 className="text-sm font-bold text-slate-900">
                  {t.monitor.chamberMonitoringTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('compost')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E7A3A] hover:underline cursor-pointer"
              >
                <span>{t.common.viewDetails}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              <div className="md:col-span-5 flex items-center gap-4">
                <DonutChart
                  size={108}
                  strokeWidth={12}
                  centerPrimary="68%"
                  centerSecondary={t.monitor.filledUpper}
                  segments={[
                    { label: t.compost.filledLabel, value: 68, color: '#0E7A3A' },
                    { label: t.compost.remainingLabel, value: 32, color: '#E2E8F0' },
                  ]}
                />
                <div className="space-y-1.5 text-xs">
                  <div className="text-[11px] text-slate-400">{t.monitor.currentBatchLabel}</div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-slate-900 tabular-nums">CB-024</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[#0E7A3A] text-[10px] font-semibold">
                      &bull; {t.common.active}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 pt-1">{t.monitor.stageLabel}</div>
                  <div className="font-semibold text-slate-800">{t.compost.thermophilicPhase}</div>
                  <div className="flex items-center gap-4 pt-1 text-[11px]">
                    <div>
                      <span className="block text-slate-400">{t.monitor.timeElapsedLabel}</span>
                      <span className="font-bold text-slate-800 tabular-nums">2d 4h 12m</span>
                    </div>
                    <div>
                      <span className="block text-slate-400">{t.monitor.estCompletionLabel}</span>
                      <span className="font-bold text-slate-800 tabular-nums">5d 8h</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="md:col-span-7 space-y-3">
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { label: t.common.temperature, val: '56.8°C', sub: t.compost.rangeTemp },
                    { label: t.common.moisture, val: '62%', sub: t.compost.rangeMoisture },
                    {
                      label: t.monitor.aerationOxygenLabel,
                      val: '78%',
                      sub: t.compost.optimalOxygen,
                    },
                  ].map((s) => (
                    <div
                      key={s.label}
                      className="rounded-xl bg-slate-50 border border-slate-100 p-3 space-y-1"
                    >
                      <div className="text-[10.5px] text-slate-500">{s.label}</div>
                      <div className="text-base font-extrabold text-slate-900 tabular-nums">
                        {s.val}
                      </div>
                      <span className="inline-block px-1.5 py-0.5 rounded bg-emerald-50 text-[#0E7A3A] text-[10px] font-semibold">
                        {t.common.normal}
                      </span>
                      <div className="text-[10px] text-slate-400 tabular-nums">{s.sub}</div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-xl bg-slate-50 border border-slate-100 px-3 py-2 flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-slate-700">{t.monitor.wateringLabel}</span>
                      <span className="block text-[10px] text-slate-400">
                        {formatMsg(t.monitor.lastTimeTemplate, { time: '08:15 AM' })}
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-slate-200/70 text-slate-600 text-[10.5px] font-semibold">
                      {t.common.idle}
                    </span>
                  </div>
                  <div className="rounded-xl bg-[#EFFAF3] border border-[#D7ECDD] px-3 py-2 flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-slate-700">{t.monitor.aerationLabel}</span>
                      <span className="block text-[10px] text-slate-400">
                        {formatMsg(t.monitor.lastTimeTemplate, { time: '10:30 AM' })}
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-[#0E7A3A] text-[10.5px] font-semibold">
                      &bull; {t.common.active}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Conveyor & Sorting + System Health */}
        <div className="lg:col-span-4 space-y-5">
          <section className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ConveyorIcon className="w-4 h-4 text-[#0E7A3A]" />
                <h2 className="text-sm font-bold text-slate-900">
                  {t.monitor.conveyorSortingTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('conveyor')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E7A3A] hover:underline cursor-pointer"
              >
                <span>{t.common.viewDetails}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="rounded-xl bg-slate-50 border border-slate-100 px-3.5 py-2.5 flex items-center justify-between text-xs">
                <div>
                  <span className="text-slate-400 block text-[10.5px]">{t.common.conveyor}</span>
                  <span className="font-bold text-slate-900 tabular-nums">1.2 m/s</span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[#0E7A3A] text-[11px] font-semibold">
                  &bull; {t.common.running}
                </span>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-100 px-3.5 py-2.5 flex items-center justify-between text-xs">
                <span className="text-slate-600 font-medium">{t.monitor.entrySensor}</span>
                <span className="font-semibold text-emerald-700">
                  &bull; {t.monitor.objectDetected}
                </span>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <div className="text-xs font-bold text-slate-800">{t.common.sortingArms}</div>
              {[
                { arm: t.monitor.armLabels.arm1, status: t.common.ready, color: 'text-emerald-700' },
                { arm: t.monitor.armLabels.arm2, status: t.common.moving, color: 'text-amber-600' },
                { arm: t.monitor.armLabels.arm3, status: t.common.ready, color: 'text-emerald-700' },
              ].map((a) => (
                <div
                  key={a.arm}
                  className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100 last:border-0"
                >
                  <span className="text-slate-700 font-medium">{a.arm}</span>
                  <span className={`font-semibold ${a.color}`}>&bull; {a.status}</span>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-1">
              <div className="text-xs font-bold text-slate-800">{t.monitor.itemsSortedLastHour}</div>
              <div className="space-y-1.5 text-xs">
                {[
                  { label: t.common.organic, val: '42 kg', dot: 'bg-[#0E7A3A]' },
                  { label: t.common.plastic, val: '18 kg', dot: 'bg-sky-600' },
                  { label: t.common.metal, val: '9 kg', dot: 'bg-slate-400' },
                  { label: t.common.other, val: '6 kg', dot: 'bg-amber-500' },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-slate-600">
                      <span className={`w-2 h-2 rounded-full ${item.dot}`} />
                      {item.label}
                    </span>
                    <span className="font-bold text-slate-900 tabular-nums">{item.val}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* System Health */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-5">
            <div className="flex items-center gap-2.5 mb-4">
              <SystemHealthIcon sizeClass="w-8 h-8" />
              <h2 className="text-sm font-bold text-slate-900">{t.monitor.systemHealthTitle}</h2>
            </div>
            <div className="flex items-center gap-4">
              <DonutChart
                size={88}
                strokeWidth={10}
                centerPrimary="100%"
                segments={[{ label: t.common.healthy, value: 100, color: '#0E7A3A' }]}
              />
              <div>
                <div className="text-sm font-bold text-slate-900">
                  {t.monitor.allSystemsOperational}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">{t.monitor.noCriticalIssues}</div>
                <div className="text-[10.5px] text-slate-400 mt-2 tabular-nums">
                  {t.monitor.lastUpdatedPrefix} Tue, 10 Jun 2025 &middot; 10:42 AM
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Bottom Row: Recent Activity & Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#0E7A3A]" />
              <h2 className="text-sm font-bold text-slate-900">{t.monitor.recentActivityTitle}</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E7A3A] hover:underline cursor-pointer"
            >
              <span>{t.common.viewAll}</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="divide-y divide-slate-100 text-xs">
            {recentRows.map((row) => (
              <div key={row.time + row.text} className="py-2.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-slate-400 tabular-nums w-14 shrink-0">{row.time}</span>
                  <span className="text-slate-800 font-medium">{row.text}</span>
                </div>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                    row.isSuccess ? 'bg-emerald-50 text-[#0E7A3A]' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {row.badge}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <h2 className="text-sm font-bold text-slate-900">{t.monitor.alertsTitle}</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('alerts')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E7A3A] hover:underline cursor-pointer"
            >
              <span>{t.common.viewAll}</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="divide-y divide-slate-100 text-xs">
            {alertRows.map((row) => (
              <div key={row.time + row.text} className="py-2.5 flex items-center justify-between gap-3">
                <span
                  className={`font-medium ${
                    row.level === 'high'
                      ? 'text-rose-600'
                      : row.level === 'warn'
                      ? 'text-amber-700'
                      : 'text-slate-700'
                  }`}
                >
                  {row.text}
                </span>
                <span className="text-slate-400 tabular-nums shrink-0">{row.time}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
