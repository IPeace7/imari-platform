import React, { useEffect, useState } from 'react';
import { X, Check, Shield, Bell, Cpu, User, Camera, Globe } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { UserProfile } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  onUpdateUser: (updated: UserProfile) => void;
  onOpenProfileEditor?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  user,
  onUpdateUser,
  onOpenProfileEditor,
}) => {
  const { t, language, setLanguage, languages } = useLanguage();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [facility, setFacility] = useState(user.facility);
  const [tempThreshold, setTempThreshold] = useState('65');
  const [moistureMin, setMoistureMin] = useState('50');
  const [autoAeration, setAutoAeration] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setName(user.name);
      setEmail(user.email);
      setFacility(user.facility);
      setSaved(false);
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUser({
      ...user,
      name: name.trim() || user.name,
      email: email.trim() || user.email,
      facility: facility.trim() || user.facility,
    });
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 900);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h2 id="settings-modal-title" className="text-lg font-bold text-slate-900">
              {t.modals.settings.title}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {t.modals.settings.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label={t.modals.settings.closeAria}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                <User className="w-3.5 h-3.5" />
                <span>{t.modals.settings.operatorProfile}</span>
              </div>
              {onOpenProfileEditor && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenProfileEditor();
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E7A3A] hover:underline cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>{t.modals.settings.editPhotoAndProfile}</span>
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {t.modals.settings.fullName}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {t.modals.settings.email}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                {t.modals.settings.facilityLocation}
              </label>
              <input
                type="text"
                value={facility}
                onChange={(e) => setFacility(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
              />
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
              <Globe className="w-3.5 h-3.5" />
              <span>{t.modals.settings.languageSectionTitle}</span>
            </div>
            <p className="text-xs text-slate-500">{t.modals.settings.languageDesc}</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {languages.map((item) => {
                const isActive = item.code === language;
                return (
                  <button
                    key={item.code}
                    type="button"
                    data-settings-lang={item.code}
                    onClick={() => setLanguage(item.code)}
                    className={`px-3 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer text-left flex items-center justify-between ${
                      isActive
                        ? 'bg-[#EFFAF2] border-[#0E7A3A] text-[#0E7A3A]'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="truncate">{item.nativeName}</span>
                    {isActive && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
              <Cpu className="w-3.5 h-3.5" />
              <span>{t.modals.settings.thresholdsTitle}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {t.modals.settings.maxTemp}
                </label>
                <input
                  type="number"
                  value={tempThreshold}
                  onChange={(e) => setTempThreshold(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {t.modals.settings.minMoisture}
                </label>
                <input
                  type="number"
                  value={moistureMin}
                  onChange={(e) => setMoistureMin(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
              <Bell className="w-3.5 h-3.5" />
              <span>{t.modals.settings.automationTitle}</span>
            </div>
            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <span className="block text-sm font-medium text-slate-800">
                  {t.modals.settings.autoAerationTitle}
                </span>
                <span className="block text-xs text-slate-500">
                  {t.modals.settings.autoAerationDesc}
                </span>
              </div>
              <input
                type="checkbox"
                checked={autoAeration}
                onChange={(e) => setAutoAeration(e.target.checked)}
                className="h-4 w-4 accent-emerald-700 rounded cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <span className="block text-sm font-medium text-slate-800">
                  {t.modals.settings.criticalEmailsTitle}
                </span>
                <span className="block text-xs text-slate-500">
                  {t.modals.settings.criticalEmailsDesc}
                </span>
              </div>
              <input
                type="checkbox"
                checked={emailAlerts}
                onChange={(e) => setEmailAlerts(e.target.checked)}
                className="h-4 w-4 accent-emerald-700 rounded cursor-pointer"
              />
            </label>
          </div>

          <div className="rounded-lg bg-slate-50 border border-slate-200 px-3.5 py-2.5 flex items-center gap-2.5 text-xs text-slate-600">
            <Shield className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>{t.modals.settings.sessionNotice}</span>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0E7A3A] hover:bg-[#0B632E] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {saved ? (
                <>
                  <Check className="w-4 h-4" />
                  {t.modals.settings.saved}
                </>
              ) : (
                t.modals.settings.savePreferences
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
