import React, { useMemo, useState } from 'react';
import {
  Clock,
  ChevronRight,
  Radio,
  Cpu,
  Target,
  Play,
  Pause,
  Square,
  RotateCcw,
  Leaf,
  Package,
  Wrench,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Check,
  AlertCircle,
} from 'lucide-react';
import { DonutChart } from '../components/Charts';
import { ConveyorIcon } from '../components/ImariIcons';
import { INITIAL_CONVEYOR_EVENTS, INITIAL_SORTING_ARMS } from '../data/imariData';
import { AppRoute, ConveyorEventItem, SortingArmItem, SystemRunState } from '../types';

interface ConveyorPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const ConveyorPage: React.FC<ConveyorPageProps> = ({ onNavigate }) => {
  const [arms, setArms] = useState<SortingArmItem[]>(INITIAL_SORTING_ARMS);
  const [selectedArmIds, setSelectedArmIds] = useState<string[]>(['arm-1']);
  const [events, setEvents] = useState<ConveyorEventItem[]>(INITIAL_CONVEYOR_EVENTS);
  const [lastUpdated, setLastUpdated] = useState('Tue, 10 Jun 2025 · 10:42 AM');
  const [controlFeedback, setControlFeedback] = useState<string | null>(null);

  const activeArmCount = useMemo(
    () => arms.filter((a) => a.status === 'Active').length,
    [arms]
  );

  const runState: SystemRunState = useMemo(() => {
    if (activeArmCount > 0) return 'Running';
    if (arms.some((a) => a.status === 'Paused')) return 'Paused';
    return 'Stopped';
  }, [arms, activeArmCount]);

  const speed = useMemo(() => {
    if (activeArmCount === 0) return '0.0 m/s';
    if (activeArmCount === 3) return '1.2 m/s';
    if (activeArmCount === 2) return '0.9 m/s';
    return '0.6 m/s';
  }, [activeArmCount]);

  const selectedNames = useMemo(
    () => arms.filter((a) => selectedArmIds.includes(a.id)).map((a) => a.name),
    [arms, selectedArmIds]
  );

  const toggleArmSelection = (armId: string) => {
    setSelectedArmIds((prev) =>
      prev.includes(armId) ? prev.filter((id) => id !== armId) : [...prev, armId]
    );
  };

  const selectAllArms = () => setSelectedArmIds(arms.map((a) => a.id));
  const clearArmSelection = () => setSelectedArmIds([]);

  const pushEvent = (
    title: string,
    description: string,
    severity: ConveyorEventItem['severity']
  ) => {
    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setEvents((prev) => [
      {
        id: `ce-${Date.now()}`,
        title,
        description,
        time: nowLabel,
        severity,
      },
      ...prev.slice(0, 4),
    ]);
    setLastUpdated(`Updated ${nowLabel} (Simulated)`);
  };

  const handleControl = (action: 'start' | 'pause' | 'stop' | 'reset') => {
    if (selectedArmIds.length === 0) {
      setControlFeedback('Select at least one sorting arm before issuing a command.');
      return;
    }

    const targetLabel =
      selectedArmIds.length === arms.length
        ? 'All 3 arms'
        : selectedNames.join(', ');

    if (action === 'start') {
      setArms((prev) =>
        prev.map((a) => (selectedArmIds.includes(a.id) ? { ...a, status: 'Active' } : a))
      );
      setControlFeedback(`Simulated command: Started ${targetLabel}. Unselected arms unchanged.`);
      pushEvent(`Started ${targetLabel}`, 'Selected sorting arm(s) resumed operation', 'Success');
    } else if (action === 'pause') {
      setArms((prev) =>
        prev.map((a) => (selectedArmIds.includes(a.id) ? { ...a, status: 'Paused' } : a))
      );
      setControlFeedback(`Simulated command: Paused ${targetLabel}. Unselected arms unchanged.`);
      pushEvent(`Paused ${targetLabel}`, 'Operator paused selected sorting arm(s)', 'Info');
    } else if (action === 'stop') {
      setArms((prev) =>
        prev.map((a) => (selectedArmIds.includes(a.id) ? { ...a, status: 'Stopped' } : a))
      );
      setControlFeedback(`Simulated command: Stopped ${targetLabel}. Unselected arms unchanged.`);
      pushEvent(`Stopped ${targetLabel}`, 'Selected sorting arm(s) halted by operator', 'Warning');
    } else {
      setArms((prev) =>
        prev.map((a) => {
          if (!selectedArmIds.includes(a.id)) return a;
          const baseline = INITIAL_SORTING_ARMS.find((init) => init.id === a.id);
          return baseline ? { ...baseline } : { ...a, status: 'Active' };
        })
      );
      setControlFeedback(`Simulated command: Reset ${targetLabel} to baseline active state.`);
      pushEvent(`Reset ${targetLabel}`, 'Selected arm(s) restored to baseline state', 'Info');
    }
  };

  const statusColorClass = (status: SortingArmItem['status']) => {
    if (status === 'Active') return 'text-emerald-700';
    if (status === 'Paused') return 'text-amber-600';
    return 'text-rose-600';
  };

  const statusDotClass = (status: SortingArmItem['status']) => {
    if (status === 'Active') return 'bg-emerald-500';
    if (status === 'Paused') return 'bg-amber-500';
    return 'bg-rose-500';
  };

  const severityStyle = (sev: ConveyorEventItem['severity']) => {
    switch (sev) {
      case 'Normal':
        return 'bg-emerald-50 text-emerald-700';
      case 'Info':
        return 'bg-sky-50 text-sky-700';
      case 'Success':
        return 'bg-emerald-100 text-emerald-800';
      case 'Warning':
        return 'bg-amber-50 text-amber-700';
      case 'Critical':
        return 'bg-rose-50 text-rose-700';
    }
  };

  const dotStyle = (sev: ConveyorEventItem['severity']) => {
    switch (sev) {
      case 'Normal':
      case 'Success':
        return 'bg-emerald-500';
      case 'Info':
        return 'bg-sky-500';
      case 'Warning':
        return 'bg-amber-500';
      case 'Critical':
        return 'bg-rose-500';
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Mint Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-[linear-gradient(108deg,#EFFAF2_0%,#E7F6EC_52%,#D5EEDE_100%)] border border-[#D7ECDD] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.14)_0%,transparent_68%)]"
        />
        <div className="relative z-10 space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#0E7A3A] uppercase">
            <ConveyorIcon className="w-4 h-4 text-[#0E7A3A]" />
            <span>Conveyor System</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-extrabold text-slate-900">Automated Waste Sorting</h1>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                runState === 'Running'
                  ? 'bg-emerald-100 text-emerald-800'
                  : runState === 'Paused'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-rose-100 text-rose-800'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  runState === 'Running'
                    ? 'bg-emerald-600'
                    : runState === 'Paused'
                    ? 'bg-amber-600'
                    : 'bg-rose-600'
                }`}
              />
              {runState}
            </span>
          </div>
          <p className="text-xs text-slate-600 max-w-2xl">
            Monitors the movement of waste across the conveyor line and manages individual sorting
            arms using intelligent sensors and selective controls.
          </p>
        </div>

        <div className="relative z-10 bg-white/95 rounded-xl border border-[#D7ECDD] px-4 py-2.5 flex items-center gap-3 shrink-0 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <Clock className="w-4 h-4 text-slate-400" />
          <div>
            <div className="text-[10.5px] text-slate-400">Last updated</div>
            <div className="text-xs font-semibold text-slate-800 tabular-nums">{lastUpdated}</div>
          </div>
        </div>
      </section>

      {/* 4-Column KPI Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-start justify-between">
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-xl bg-emerald-50 text-[#0E7A3A] flex items-center justify-center shrink-0">
              <ConveyorIcon className="w-[19px] h-[19px]" />
            </span>
            <div>
              <div className="text-xs text-slate-500">Conveyor</div>
              <div className="text-lg font-extrabold text-slate-900 tabular-nums mt-0.5">
                {speed}
              </div>
              <div className="text-[11px] font-medium text-emerald-700 flex items-center gap-1 mt-0.5">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    runState === 'Running'
                      ? 'bg-emerald-500'
                      : runState === 'Paused'
                      ? 'bg-amber-500'
                      : 'bg-rose-500'
                  }`}
                />
                {runState} ({activeArmCount}/3 arms)
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-300" />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-start justify-between">
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-xl bg-emerald-50 text-[#0E7A3A] flex items-center justify-center shrink-0">
              <Radio className="w-4 h-4" />
            </span>
            <div>
              <div className="text-xs text-slate-500">Entry Sensor</div>
              <div className="text-lg font-extrabold text-slate-900 mt-0.5">
                {runState === 'Stopped' ? 'Standby' : 'Online'}
              </div>
              <div className="text-[11px] font-medium text-emerald-700 flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {runState === 'Stopped' ? 'Idle' : 'Detecting waste'}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-300" />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-start justify-between">
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-xl bg-emerald-50 text-[#0E7A3A] flex items-center justify-center shrink-0">
              <Cpu className="w-4 h-4" />
            </span>
            <div>
              <div className="text-xs text-slate-500">Sorting Arms</div>
              <div className="text-lg font-extrabold text-slate-900 tabular-nums mt-0.5">
                {arms.length} arms
              </div>
              <div className="text-[10.5px] text-slate-500 space-y-0.5 mt-0.5">
                {arms.map((arm) => (
                  <div key={arm.id} className="flex items-center justify-between gap-4">
                    <span>{arm.name}</span>
                    <span className={`font-semibold ${statusColorClass(arm.status)}`}>
                      {arm.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-300" />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-start justify-between">
          <div className="flex items-start gap-3">
            <span className="w-9 h-9 rounded-xl bg-emerald-50 text-[#0E7A3A] flex items-center justify-center shrink-0">
              <Target className="w-4 h-4" />
            </span>
            <div>
              <div className="text-xs text-slate-500">Sorting Performance</div>
              <div className="text-lg font-extrabold text-slate-900 tabular-nums mt-0.5">96%</div>
              <div className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                1,248 items processed
              </div>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-300" />
        </div>
      </section>

      {/* Middle Row: Sorting Arms (Selective) & System Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Sorting Arms */}
        <section className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[#0E7A3A]" />
              <h2 className="text-sm font-bold text-slate-900">Sorting Arms</h2>
              <span className="text-[11px] text-slate-500">
                (Click an arm to select/deselect for control)
              </span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={selectedArmIds.length === arms.length ? clearArmSelection : selectAllArms}
                className="text-xs font-semibold text-slate-600 hover:text-[#0E7A3A] cursor-pointer"
              >
                {selectedArmIds.length === arms.length ? 'Clear selection' : 'Select all arms'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('monitor')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E7A3A] hover:underline cursor-pointer"
              >
                <span>View details</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {arms.map((arm) => {
              const isSelected = selectedArmIds.includes(arm.id);

              const cardBg =
                arm.accent === 'green'
                  ? 'bg-[#EFFAF3]'
                  : arm.accent === 'blue'
                  ? 'bg-[#F2F7FF]'
                  : 'bg-[#F8FAFC]';

              const borderStyle = isSelected
                ? 'border-[#0E7A3A] ring-2 ring-[#0E7A3A]/20 shadow-sm'
                : 'border-slate-200/80 opacity-85 hover:opacity-100';

              const iconBadge =
                arm.accent === 'green'
                  ? 'bg-emerald-100 text-emerald-700'
                  : arm.accent === 'blue'
                  ? 'bg-sky-100 text-sky-700'
                  : 'bg-slate-200 text-slate-700';

              const categoryColor =
                arm.accent === 'green'
                  ? 'text-emerald-700'
                  : arm.accent === 'blue'
                  ? 'text-sky-700'
                  : 'text-slate-700';

              return (
                <div
                  key={arm.id}
                  role="checkbox"
                  aria-checked={isSelected}
                  tabIndex={0}
                  onClick={() => toggleArmSelection(arm.id)}
                  onKeyDown={(e) => {
                    if (e.key === ' ' || e.key === 'Enter') {
                      e.preventDefault();
                      toggleArmSelection(arm.id);
                    }
                  }}
                  className={`rounded-xl border p-4 space-y-3 transition-all cursor-pointer select-none ${cardBg} ${borderStyle}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${iconBadge}`}
                      >
                        {arm.category === 'Organic' && <Leaf className="w-4 h-4" />}
                        {arm.category === 'Plastic' && <Package className="w-4 h-4" />}
                        {arm.category === 'Metal' && <Wrench className="w-4 h-4" />}
                      </span>
                      <div>
                        <div className="text-[11px] font-semibold text-slate-500">{arm.name}</div>
                        <div className="text-sm font-bold text-slate-900">{arm.title}</div>
                      </div>
                    </div>

                    <span
                      className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-[#0E7A3A] border-[#0E7A3A] text-white'
                          : 'bg-white border-slate-300 text-transparent'
                      }`}
                      aria-hidden="true"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${statusColorClass(
                        arm.status
                      )}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${statusDotClass(arm.status)}`} />
                      {arm.status}
                    </span>
                    <span
                      className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-full ${
                        isSelected
                          ? 'bg-emerald-100 text-[#0E7A3A]'
                          : 'bg-white/80 text-slate-400'
                      }`}
                    >
                      {isSelected ? 'Selected' : 'Unselected'}
                    </span>
                  </div>

                  <div className="text-xs space-y-1">
                    <div className="text-[11px] text-slate-400">Assigned category</div>
                    <div className={`font-bold ${categoryColor}`}>{arm.category}</div>
                  </div>

                  <div className="pt-2 border-t border-slate-200/60">
                    <div className="text-[11px] text-slate-400">Successful sorts</div>
                    <div className="flex items-baseline gap-2 mt-0.5">
                      <span className="text-lg font-extrabold text-slate-900 tabular-nums">
                        {arm.successfulSorts}
                      </span>
                      <span className={`text-[11px] font-semibold tabular-nums ${categoryColor}`}>
                        {arm.sharePercent}%
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* System Controls (Target Selected Arms Only) */}
        <section className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ConveyorIcon className="w-4 h-4 text-[#0E7A3A]" />
                <h2 className="text-sm font-bold text-slate-900">System Controls</h2>
              </div>
              <span className="text-[11px] font-semibold text-[#0E7A3A] tabular-nums">
                {selectedArmIds.length}/3 targeted
              </span>
            </div>

            {/* Arm Selector Strip right inside System Controls */}
            <div className="rounded-xl bg-[#F7FBF8] border border-emerald-100 p-3 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-slate-700">Target Arms:</span>
                <button
                  type="button"
                  onClick={selectedArmIds.length === arms.length ? clearArmSelection : selectAllArms}
                  className="font-semibold text-[#0E7A3A] hover:underline cursor-pointer"
                >
                  {selectedArmIds.length === arms.length ? 'None' : 'All 3'}
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {arms.map((arm) => {
                  const activeSel = selectedArmIds.includes(arm.id);
                  return (
                    <button
                      key={arm.id}
                      type="button"
                      onClick={() => toggleArmSelection(arm.id)}
                      className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                        activeSel
                          ? 'bg-[#0E7A3A] border-[#0E7A3A] text-white'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-emerald-300'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${activeSel ? 'bg-white' : statusDotClass(arm.status)}`} />
                      <span>{arm.name}</span>
                    </button>
                  );
                })}
              </div>
              <div className="text-[11px] text-slate-500">
                {selectedArmIds.length > 0 ? (
                  <>
                    Actions will apply only to:{' '}
                    <span className="font-semibold text-slate-800">{selectedNames.join(', ')}</span>
                  </>
                ) : (
                  <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    Select at least one arm above
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={selectedArmIds.length === 0}
                onClick={() => handleControl('start')}
                className="h-11 rounded-xl bg-[#0E7A3A] hover:bg-[#0B632E] disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Start</span>
              </button>
              <button
                type="button"
                disabled={selectedArmIds.length === 0}
                onClick={() => handleControl('pause')}
                className="h-11 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-45 disabled:cursor-not-allowed text-slate-800 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Pause className="w-4 h-4" />
                <span>Pause</span>
              </button>
              <button
                type="button"
                disabled={selectedArmIds.length === 0}
                onClick={() => handleControl('stop')}
                className="h-11 rounded-xl bg-rose-50 hover:bg-rose-100 disabled:opacity-45 disabled:cursor-not-allowed text-rose-700 border border-rose-100 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Stop</span>
              </button>
              <button
                type="button"
                disabled={selectedArmIds.length === 0}
                onClick={() => handleControl('reset')}
                className="h-11 rounded-xl bg-slate-50 hover:bg-slate-100 disabled:opacity-45 disabled:cursor-not-allowed text-slate-700 border border-slate-200 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-100 px-3 py-2 text-[11px] text-slate-600 leading-snug">
            {controlFeedback ||
              'Simulated selective controls: commands affect only your chosen arm(s).'}
          </div>
        </section>
      </div>

      {/* Bottom Row: Waste Processing & Outputs + Recent Activity & Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Waste Processing & Outputs */}
        <section className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 p-5 space-y-5">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#0E7A3A]" />
            <h2 className="text-sm font-bold text-slate-900">Waste Processing &amp; Outputs</h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-[#EFFAF3] border border-[#D7ECDD] p-3.5 flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-white text-[#0E7A3A] flex items-center justify-center border border-[#D7ECDD]">
                <Package className="w-4 h-4" />
              </span>
              <div>
                <div className="text-[11px] text-slate-500">Total Detected</div>
                <div className="text-base font-extrabold text-slate-900 tabular-nums">
                  1,248 <span className="text-xs font-medium text-slate-500">items</span>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-[#F4F8FF] border border-sky-100 p-3.5 flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-white text-sky-600 flex items-center justify-center border border-sky-100">
                <CheckCircle2 className="w-4 h-4" />
              </span>
              <div>
                <div className="text-[11px] text-slate-500">Total Sorted</div>
                <div className="text-base font-extrabold text-slate-900 tabular-nums">
                  1,201 <span className="text-xs font-medium text-slate-500">items</span>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold text-slate-800 mb-3">Sorting Output by Category</h3>
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <DonutChart
                size={132}
                strokeWidth={16}
                centerPrimary="1,201"
                centerSecondary="sorted items"
                segments={[
                  { label: 'Organic', value: 642, color: '#0E7A3A' },
                  { label: 'Plastic', value: 387, color: '#2563EB' },
                  { label: 'Metal', value: 219, color: '#94A3B8' },
                ]}
              />

              <div className="flex-1 w-full space-y-3">
                {[
                  { label: 'Organic', weight: '642 kg', pct: '53.2%', width: '53.2%', color: 'bg-[#0E7A3A]' },
                  { label: 'Plastic', weight: '387 kg', pct: '32.2%', width: '32.2%', color: 'bg-sky-600' },
                  { label: 'Metal', weight: '219 kg', pct: '14.6%', width: '14.6%', color: 'bg-slate-400' },
                ].map((row) => (
                  <div key={row.label} className="grid grid-cols-12 items-center gap-2 text-xs">
                    <div className="col-span-4 flex items-center gap-2 font-medium text-slate-700">
                      <span className={`w-2 h-2 rounded-full ${row.color}`} />
                      <span>{row.label}</span>
                    </div>
                    <div className="col-span-3 font-bold text-slate-900 tabular-nums text-right">
                      {row.weight}
                    </div>
                    <div className="col-span-2 text-slate-400 tabular-nums text-right">
                      {row.pct}
                    </div>
                    <div className="col-span-3 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div className={`h-full rounded-full ${row.color}`} style={{ width: row.width }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Recent Activity & Alerts */}
        <section className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#0E7A3A]" />
              <h2 className="text-sm font-bold text-slate-900">Recent Activity &amp; Alerts</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('alerts')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E7A3A] hover:underline cursor-pointer"
            >
              <span>View all</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {events.map((ev) => (
              <div key={ev.id} className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${dotStyle(ev.severity)}`} />
                  <div>
                    <div className="text-xs font-bold text-slate-900">{ev.title}</div>
                    <div className="text-[11px] text-slate-500">{ev.description}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-[11px] text-slate-400 tabular-nums">{ev.time}</span>
                  <span
                    className={`px-2.5 py-0.5 rounded-md text-[10.5px] font-semibold ${severityStyle(
                      ev.severity
                    )}`}
                  >
                    {ev.severity}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
