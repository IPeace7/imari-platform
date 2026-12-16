import React, { useState } from 'react';
import {
  Thermometer,
  Droplet,
  Wind,
  Leaf,
  TrendingUp,
  Calendar,
  Clock,
  Settings,
  Fan,
  ChevronRight,
  ArrowRight,
  Play,
  Pause,
  AlertTriangle,
  Info,
  Package,
  Layers,
  Bell,
  Truck,
} from 'lucide-react';
import { DonutChart, SmoothAreaLineChart } from '../components/Charts';
import { CompostBinIcon } from '../components/ImariIcons';
import { COMPOST_ALERTS, DECOMPOSITION_SERIES } from '../data/imariData';
import { useLanguage } from '../i18n/LanguageContext';
import { AppRoute } from '../types';

interface CompostPageProps {
  onNavigate: (route: AppRoute) => void;
}

type CompostActionNoteKey = 'watering' | 'aeration' | 'turning' | 'started' | 'paused';

export const CompostPage: React.FC<CompostPageProps> = ({ onNavigate }) => {
  const { t } = useLanguage();
  const [processingActive, setProcessingActive] = useState(true);
  const [temperature, setTemperature] = useState(56.8);
  const [moisture, setMoisture] = useState(62);
  const [oxygen, setOxygen] = useState(78);
  const [actionNoteKey, setActionNoteKey] = useState<CompostActionNoteKey | null>(null);

  const handleWatering = () => {
    setMoisture((m) => Math.min(70, m + 2));
    setActionNoteKey('watering');
  };

  const handleAeration = () => {
    setOxygen((o) => Math.min(85, o + 2));
    setTemperature((temp) => Number((temp - 0.4).toFixed(1)));
    setActionNoteKey('aeration');
  };

  const handleTurning = () => {
    setActionNoteKey('turning');
  };

  const actionNoteMap: Record<CompostActionNoteKey, string> = {
    watering: t.compost.noteWatering,
    aeration: t.compost.noteAeration,
    turning: t.compost.noteTurning,
    started: t.compost.noteStarted,
    paused: t.compost.notePaused,
  };

  const alertCopyMap: Record<string, { title: string; subtitle: string }> = {
    'ca-1': { title: t.compost.alerts.ca1Title, subtitle: t.compost.alerts.ca1Sub },
    'ca-2': { title: t.compost.alerts.ca2Title, subtitle: t.compost.alerts.ca2Sub },
    'ca-3': { title: t.compost.alerts.ca3Title, subtitle: t.compost.alerts.ca3Sub },
  };

  return (
    <div className="space-y-5">
      {/* Top Banner + Decomposition Progress Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="relative overflow-hidden lg:col-span-8 rounded-2xl bg-[linear-gradient(108deg,#EFFAF2_0%,#E7F6EC_52%,#D5EEDE_100%)] border border-[#D7ECDD] p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 w-64 h-64 rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.14)_0%,transparent_68%)]"
          />
          <div className="relative z-10">
            <p className="text-[11px] font-bold tracking-wider text-[#0E7A3A] uppercase">
              {t.compost.eyebrow}
            </p>
            <h1 className="text-2xl font-extrabold text-slate-900 mt-1">{t.compost.title}</h1>
            <p className="text-xs text-slate-600 mt-1">{t.compost.subtitle}</p>
          </div>

          <div className="relative z-10 flex flex-wrap items-center gap-2.5 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-semibold ${
                processingActive
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  processingActive ? 'bg-emerald-600' : 'bg-amber-600'
                }`}
              />
              {processingActive ? t.common.active : t.common.paused}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/90 border border-emerald-100 font-semibold text-slate-700 tabular-nums">
              {t.compost.currentBatchBadge}
            </span>
            <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 font-semibold text-[#0E7A3A]">
              {t.compost.thermophilicPhase}
            </span>
          </div>
        </section>

        <section
          onClick={() => onNavigate('monitor')}
          className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col justify-between cursor-pointer hover:border-emerald-200 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              {t.compost.decompositionProgress}
            </span>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </div>
          <div className="my-2">
            <div className="text-3xl font-extrabold text-slate-900 tabular-nums">68%</div>
            <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden mt-3">
              <div className="h-full bg-[#0E7A3A] rounded-full" style={{ width: '68%' }} />
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>{t.compost.estCompletion2Days}</span>
          </div>
        </section>
      </div>

      {/* 4-Column Sensor KPI Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-start justify-between">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-full bg-[#EAF7EF] text-[#0E7A3A] flex items-center justify-center shrink-0">
              <Thermometer className="w-[18px] h-[18px]" />
            </span>
            <div>
              <div className="text-xs text-slate-500">{t.common.temperature}</div>
              <div className="text-xl font-extrabold text-slate-900 tabular-nums mt-0.5">
                {temperature}°C
              </div>
              <div className="text-[11px] font-medium text-emerald-700 mt-0.5">
                &bull; {t.compost.withinRange}
              </div>
              <div className="text-[10.5px] text-slate-400 tabular-nums">{t.compost.rangeTemp}</div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-300" />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-start justify-between">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-full bg-[#EAF7EF] text-[#0E7A3A] flex items-center justify-center shrink-0">
              <Droplet className="w-[18px] h-[18px]" />
            </span>
            <div>
              <div className="text-xs text-slate-500">{t.common.moisture}</div>
              <div className="text-xl font-extrabold text-slate-900 tabular-nums mt-0.5">
                {moisture}%
              </div>
              <div className="text-[11px] font-medium text-emerald-700 mt-0.5">
                &bull; {t.compost.optimalLabel}
              </div>
              <div className="text-[10.5px] text-slate-400 tabular-nums">
                {t.compost.rangeMoisture}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-300" />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-start justify-between">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-full bg-[#EAF7EF] text-[#0E7A3A] flex items-center justify-center shrink-0">
              <Wind className="w-[18px] h-[18px]" />
            </span>
            <div>
              <div className="text-xs text-slate-500">{t.monitor.aerationOxygenLabel}</div>
              <div className="text-xl font-extrabold text-slate-900 tabular-nums mt-0.5">
                {oxygen}%
              </div>
              <div className="text-[11px] font-medium text-emerald-700 mt-0.5">
                &bull; {t.compost.goodLabel}
              </div>
              <div className="text-[10.5px] text-slate-400 tabular-nums">
                {t.compost.optimalOxygen}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-300" />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-start justify-between">
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-full bg-[#EAF7EF] text-[#0E7A3A] flex items-center justify-center shrink-0">
              <Leaf className="w-[18px] h-[18px]" />
            </span>
            <div>
              <div className="text-xs text-slate-500">{t.compost.biologicalActivity}</div>
              <div className="text-xl font-extrabold text-slate-900 mt-0.5">
                {t.compost.highLabel}
              </div>
              <div className="text-[11px] font-medium text-emerald-700 mt-0.5">
                &bull; {t.common.active}
              </div>
              <div className="text-[10.5px] text-slate-400 tabular-nums">
                {t.compost.progress68}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-300" />
        </div>
      </section>

      {/* Middle Row: Decomposition Progress Chart + Process Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#0E7A3A]" />
              <h2 className="text-sm font-bold text-slate-900">{t.compost.decompositionProgress}</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('monitor')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E7A3A] hover:underline cursor-pointer"
            >
              <span>{t.common.viewDetails}</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-4 border-b border-slate-100 text-xs">
            <div className="px-3 py-1.5 rounded-xl bg-[#EFFAF3] border border-[#D7ECDD]">
              <span className="block text-[10.5px] text-slate-400">
                {t.compost.currentBatchLabel}
              </span>
              <span className="text-sm font-extrabold text-[#0E7A3A] tabular-nums">CB-024</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
              <div>
                <span className="block text-[10.5px] text-slate-400">{t.compost.startedLabel}</span>
                <span className="font-semibold text-slate-800 tabular-nums">
                  Mon, 9 Jun 2025 &middot; 08:30 AM
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#0E7A3A] shrink-0" />
              <div>
                <span className="block text-[10.5px] text-slate-400">
                  {t.compost.elapsedTimeLabel}
                </span>
                <span className="font-bold text-slate-900 tabular-nums">2d 2h 12m</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-8">
              <div className="flex items-center gap-4 text-[11px] font-medium text-slate-600 mb-2">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#0E7A3A]" />
                  {t.compost.tempUnitLabel}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#4ADE80]" />
                  {t.compost.moistureUnitLabel}
                </span>
              </div>
              <SmoothAreaLineChart
                labels={DECOMPOSITION_SERIES.labels}
                series={[
                  {
                    name: t.common.temperature,
                    color: '#0E7A3A',
                    values: DECOMPOSITION_SERIES.temperature,
                  },
                  {
                    name: t.common.moisture,
                    color: '#4ADE80',
                    values: DECOMPOSITION_SERIES.moisture,
                    fillArea: false,
                  },
                ]}
                height={185}
                yMin={40}
                yMax={80}
                yTicks={[40, 50, 60, 70, 80]}
              />
            </div>

            <div className="md:col-span-4 space-y-3 rounded-xl bg-[#F6FBF8] border border-[#D7ECDD] p-4">
              <div className="flex items-start gap-2.5">
                <Thermometer className="w-4 h-4 text-[#0E7A3A] mt-0.5 shrink-0" />
                <div>
                  <div className="text-[11px] text-slate-400">{t.compost.currentTempLabel}</div>
                  <div className="text-base font-extrabold text-slate-900 tabular-nums">
                    {temperature}°C
                  </div>
                </div>
              </div>
              <div className="pt-2 border-t border-emerald-100/80 flex items-start gap-2.5">
                <Droplet className="w-4 h-4 text-[#0E7A3A] mt-0.5 shrink-0" />
                <div>
                  <div className="text-[11px] text-slate-400">{t.compost.currentMoistureLabel}</div>
                  <div className="text-base font-extrabold text-slate-900 tabular-nums">
                    {moisture}%
                  </div>
                </div>
              </div>
              <div className="pt-2 border-t border-emerald-100/80 flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                <div>
                  <div className="text-[11px] text-slate-400">
                    {t.compost.estimatedCompletionLabel}
                  </div>
                  <div className="text-xs font-bold text-[#0E7A3A] mt-0.5 tabular-nums">
                    Tue, 17 Jun 2025
                  </div>
                  <div className="text-[11px] text-[#0E7A3A]">{t.compost.approx3DaysLeft}</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Process Controls */}
        <section className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col justify-between space-y-3">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 mb-3">
              <Settings className="w-4 h-4 text-[#0E7A3A]" />
              <h2 className="text-sm font-bold text-slate-900">{t.compost.processControlsTitle}</h2>
            </div>

            <button
              type="button"
              onClick={() => {
                setProcessingActive(true);
                setActionNoteKey('started');
              }}
              className="w-full h-11 rounded-xl bg-[#0E7A3A] hover:bg-[#0B632E] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{t.compost.startProcessingBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setProcessingActive(false);
                setActionNoteKey('paused');
              }}
              className="w-full h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Pause className="w-3.5 h-3.5" />
              <span>{t.compost.pauseBtn}</span>
            </button>

            <button
              type="button"
              onClick={handleWatering}
              className="w-full h-10 px-3.5 rounded-xl bg-slate-50 hover:bg-emerald-50/60 border border-slate-200/80 text-slate-700 text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Droplet className="w-3.5 h-3.5 text-[#0E7A3A]" />
                <span>{t.compost.startWateringBtn}</span>
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={handleAeration}
              className="w-full h-10 px-3.5 rounded-xl bg-slate-50 hover:bg-emerald-50/60 border border-slate-200/80 text-slate-700 text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Fan className="w-3.5 h-3.5 text-slate-600" />
                <span>{t.compost.activateAerationBtn}</span>
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={handleTurning}
              className="w-full h-10 px-3.5 rounded-xl bg-slate-50 hover:bg-emerald-50/60 border border-slate-200/80 text-slate-700 text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Fan className="w-3.5 h-3.5 text-slate-600" />
                <span>{t.compost.startTurningBtn}</span>
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            </button>
          </div>

          {actionNoteKey && (
            <div className="rounded-lg bg-emerald-50 border border-emerald-100 px-3 py-2 text-[11px] font-medium text-emerald-800">
              {actionNoteMap[actionNoteKey]}
            </div>
          )}
        </section>
      </div>

      {/* Bottom 3-Column Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Chamber Capacity */}
        <section className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-[#EAF7EF] text-[#0E7A3A] flex items-center justify-center shrink-0">
                <CompostBinIcon className="w-4 h-4" />
              </span>
              <h2 className="text-sm font-bold text-slate-900">{t.compost.chamberCapacityTitle}</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('monitor')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E7A3A] hover:underline cursor-pointer"
            >
              <span>{t.common.viewDetails}</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="flex items-center gap-5">
            <DonutChart
              size={110}
              strokeWidth={13}
              centerPrimary="72%"
              centerSecondary={t.compost.filledLabel}
              segments={[
                { label: t.compost.filledLabel, value: 72, color: '#0E7A3A' },
                { label: t.compost.remainingLabel, value: 28, color: '#E2E8F0' },
              ]}
            />

            <div className="flex-1 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-slate-500">
                  <span className="w-2 h-2 rounded-full bg-[#0E7A3A] shrink-0" />
                  {t.compost.organicWasteQty}
                </span>
                <span className="font-bold text-slate-900 tabular-nums">320 kg</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-slate-500">
                  <span className="w-2 h-2 rounded-full bg-slate-300 shrink-0" />
                  {t.compost.remainingCapacity}
                </span>
                <span className="font-bold text-slate-900 tabular-nums">180 kg</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-slate-500">
                  <span className="w-2 h-2 rounded-full bg-slate-400 shrink-0" />
                  {t.compost.totalCapacity}
                </span>
                <span className="font-bold text-slate-900 tabular-nums">500 kg</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-amber-50 border border-amber-200/70 px-3.5 py-2.5 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-bold text-amber-900">{t.compost.nearFullTitle}</div>
              <div className="text-[11px] text-amber-800">{t.compost.nearFullDesc}</div>
            </div>
          </div>
        </section>

        {/* Alerts & Notifications */}
        <section className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-slate-700" />
              <h2 className="text-sm font-bold text-slate-900">{t.compost.alertsTitle}</h2>
              <span className="px-1.5 py-0.5 rounded-full bg-rose-100 text-rose-600 text-[10.5px] font-bold tabular-nums">
                2
              </span>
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

          <div className="space-y-2.5">
            {COMPOST_ALERTS.map((item) => {
              const copy = alertCopyMap[item.id] ?? {
                title: item.title,
                subtitle: item.subtitle,
              };
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate('alerts')}
                  className="w-full text-left rounded-xl bg-slate-50/80 hover:bg-slate-100/80 border border-slate-100 p-3 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                >
                  <div className="flex items-start gap-2.5">
                    {item.level === 'success' ? (
                      <span className="w-6 h-6 rounded-full bg-[#0E7A3A] text-white flex items-center justify-center shrink-0 mt-0.5">
                        <Info className="w-3.5 h-3.5" />
                      </span>
                    ) : (
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                          item.level === 'warning'
                            ? 'bg-rose-50 text-rose-500'
                            : 'bg-amber-50 text-amber-500'
                        }`}
                      >
                        <AlertTriangle className="w-3.5 h-3.5" />
                      </span>
                    )}
                    <div>
                      <div
                        className={`text-xs font-bold ${
                          item.level === 'warning'
                            ? 'text-rose-600'
                            : item.level === 'amber'
                            ? 'text-amber-700'
                            : 'text-[#0E7A3A]'
                        }`}
                      >
                        {copy.title}
                      </div>
                      <div className="text-[11px] text-slate-500">{copy.subtitle}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0 text-[10.5px] text-slate-400 tabular-nums">
                    <span>{item.time}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Compost Output */}
        <section className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Leaf className="w-4 h-4 text-[#0E7A3A] fill-[#0E7A3A]" />
              <h2 className="text-sm font-bold text-slate-900">{t.compost.compostOutputTitle}</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E7A3A] hover:underline cursor-pointer"
            >
              <span>{t.common.viewDetails}</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-[#EFFAF3] border border-[#D7ECDD] p-3.5">
              <div className="flex items-center gap-2 text-[11px] text-slate-500">
                <span className="w-6 h-6 rounded-full bg-white text-[#0E7A3A] border border-[#D7ECDD] flex items-center justify-center shrink-0">
                  <Package className="w-3.5 h-3.5" />
                </span>
                <span>{t.compost.totalCompostProduced}</span>
              </div>
              <div className="text-xl font-extrabold text-slate-900 tabular-nums mt-2">412 kg</div>
            </div>

            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 p-3.5">
              <div className="flex items-center gap-2 text-[11px] text-slate-500">
                <span className="w-6 h-6 rounded-full bg-[#EAF7EF] text-[#0E7A3A] flex items-center justify-center shrink-0">
                  <Layers className="w-3.5 h-3.5" />
                </span>
                <span>{t.compost.completedBatches}</span>
              </div>
              <div className="text-xl font-extrabold text-slate-900 tabular-nums mt-2">8</div>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-[#EAF7EF] text-[#0E7A3A] flex items-center justify-center shrink-0">
                <Truck className="w-4 h-4" />
              </span>
              <div>
                <div className="text-[11px] text-slate-500">{t.compost.readyForCollection}</div>
                <div className="text-lg font-extrabold text-slate-900 tabular-nums">120 kg</div>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-[#0E7A3A] text-[11px] font-semibold">
              {t.compost.queuedLabel}
            </span>
          </div>
        </section>
      </div>
    </div>
  );
};
