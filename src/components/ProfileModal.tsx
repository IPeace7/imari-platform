import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Camera,
  Check,
  Edit3,
  Mail,
  MapPin,
  Briefcase,
  Phone,
  RotateCcw,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { ASSETS } from '../data/imariData';
import { useLanguage } from '../i18n/LanguageContext';
import { UserProfile } from '../types';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  onUpdateUser: (updated: UserProfile) => void;
  initialEditMode?: boolean;
}

type ProfileErrorKey =
  | 'invalidType'
  | 'fileTooLarge'
  | 'processImage'
  | 'nameRequired'
  | 'validEmail'
  | 'roleRequired'
  | 'facilityRequired';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_RAW_FILE_BYTES = 4 * 1024 * 1024; // 4 MB

async function processAvatarFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('READ_ERROR'));
    reader.onload = () => {
      const rawUrl = String(reader.result || '');
      const img = new Image();
      img.onload = () => {
        const maxDim = 320;
        const scale = Math.min(1, maxDim / Math.max(img.width || maxDim, img.height || maxDim));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.onerror = () => reject(new Error('DECODE_ERROR'));
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  user,
  onUpdateUser,
  initialEditMode = false,
}) => {
  const { t } = useLanguage();
  const [isEditing, setIsEditing] = useState(initialEditMode);
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [role, setRole] = useState(user.role);
  const [facility, setFacility] = useState(user.facility);
  const [phone, setPhone] = useState(user.phone || '+250 788 123 456');
  const [bio, setBio] = useState(user.bio || '');
  const [previewAvatar, setPreviewAvatar] = useState(user.avatarUrl);
  const [errorKey, setErrorKey] = useState<ProfileErrorKey | null>(null);
  const [savedFlag, setSavedFlag] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setIsEditing(initialEditMode);
      setName(user.name);
      setEmail(user.email);
      setRole(user.role);
      setFacility(user.facility);
      setPhone(user.phone || '+250 788 123 456');
      setBio(user.bio || '');
      setPreviewAvatar(user.avatarUrl);
      setErrorKey(null);
      setSavedFlag(false);
    }
  }, [isOpen, initialEditMode, user]);

  if (!isOpen) return null;

  const errorMap: Record<ProfileErrorKey, string> = {
    invalidType: t.modals.profile.errInvalidType,
    fileTooLarge: t.modals.profile.errFileTooLarge,
    processImage: t.modals.profile.errProcessImage,
    nameRequired: t.modals.profile.errNameRequired,
    validEmail: t.modals.profile.errValidEmail,
    roleRequired: t.modals.profile.errRoleRequired,
    facilityRequired: t.modals.profile.errFacilityRequired,
  };
  const error = errorKey ? errorMap[errorKey] : '';
  const savedNotice = savedFlag ? t.modals.profile.savedNotice : '';

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorKey(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setErrorKey('invalidType');
      e.target.value = '';
      return;
    }

    if (file.size > MAX_RAW_FILE_BYTES) {
      setErrorKey('fileTooLarge');
      e.target.value = '';
      return;
    }

    try {
      const processedUrl = await processAvatarFile(file);
      setPreviewAvatar(processedUrl);
      setIsEditing(true);
    } catch {
      setErrorKey('processImage');
    }
    e.target.value = '';
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorKey(null);
    setSavedFlag(false);

    if (!name.trim()) {
      setErrorKey('nameRequired');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorKey('validEmail');
      return;
    }
    if (!role.trim()) {
      setErrorKey('roleRequired');
      return;
    }
    if (!facility.trim()) {
      setErrorKey('facilityRequired');
      return;
    }

    const updatedUser: UserProfile = {
      name: name.trim(),
      email: email.trim(),
      role: role.trim(),
      facility: facility.trim(),
      phone: phone.trim(),
      bio: bio.trim(),
      avatarUrl: previewAvatar || ASSETS.userAvatar,
    };

    onUpdateUser(updatedUser);
    setIsEditing(false);
    setSavedFlag(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div className="w-full max-w-xl rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-[#EFFAF2] via-[#F6FCF8] to-white">
          <div>
            <h2 id="profile-modal-title" className="text-lg font-bold text-slate-900">
              {isEditing ? t.modals.profile.editTitle : t.modals.profile.viewTitle}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {t.modals.profile.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-white/80 transition-colors cursor-pointer"
            aria-label={t.modals.profile.closeAria}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 max-h-[82vh] overflow-y-auto space-y-5">
          {/* Avatar Banner & Preview */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-[#F7FBF8] border border-emerald-100">
            <div className="flex items-center gap-4">
              <div className="relative shrink-0">
                <img
                  src={previewAvatar}
                  alt={name || user.name}
                  className="w-20 h-20 rounded-full object-cover border-2 border-white shadow-md bg-emerald-50"
                />
                {isEditing && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[#0E7A3A] hover:bg-[#0B632E] text-white flex items-center justify-center shadow-sm border-2 border-white cursor-pointer"
                    title={t.modals.profile.uploadTooltip}
                    aria-label={t.modals.profile.uploadTooltip}
                  >
                    <Camera className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div>
                <div className="text-base font-extrabold text-slate-900">{name || user.name}</div>
                <div className="text-xs font-medium text-[#0E7A3A]">{role || user.role}</div>
                <div className="text-xs text-slate-500 mt-0.5">{facility || user.facility}</div>
                {previewAvatar !== user.avatarUrl && (
                  <span className="inline-block mt-1.5 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                    {t.modals.profile.newPhotoPreviewNote}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handlePhotoSelect}
                className="hidden"
              />
              {isEditing ? (
                <>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-emerald-200 text-xs font-semibold text-[#0E7A3A] hover:bg-emerald-50 cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>{t.modals.profile.changePhoto}</span>
                  </button>
                  {previewAvatar !== ASSETS.userAvatar && (
                    <button
                      type="button"
                      onClick={() => setPreviewAvatar(ASSETS.userAvatar)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                      title={t.common.reset}
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{t.common.reset}</span>
                    </button>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(true);
                    setSavedFlag(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0E7A3A] hover:bg-[#0B632E] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{t.modals.profile.editProfile}</span>
                </button>
              )}
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 flex items-center gap-2 text-xs font-medium text-rose-700">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {savedNotice && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 flex items-center gap-2 text-xs font-medium text-emerald-800">
              <Check className="w-4 h-4 shrink-0 text-[#0E7A3A]" />
              <span>{savedNotice}</span>
            </div>
          )}

          {!isEditing ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                    <Mail className="w-3.5 h-3.5" />
                    <span>{t.modals.profile.emailLabel}</span>
                  </div>
                  <div className="text-sm font-semibold text-slate-900 mt-1 break-all">{user.email}</div>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                    <Phone className="w-3.5 h-3.5" />
                    <span>{t.modals.profile.phoneLabel}</span>
                  </div>
                  <div className="text-sm font-semibold text-slate-900 mt-1 tabular-nums">
                    {user.phone || '+250 788 123 456'}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>{t.modals.profile.roleLabel}</span>
                  </div>
                  <div className="text-sm font-semibold text-slate-900 mt-1">{user.role}</div>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{t.modals.profile.facilityLabel}</span>
                  </div>
                  <div className="text-sm font-semibold text-slate-900 mt-1">{user.facility}</div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                <div className="text-[11px] font-medium text-slate-400">
                  {t.modals.profile.aboutLabel}
                </div>
                <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                  {user.bio || t.modals.profile.defaultBio}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 flex items-center gap-2 text-[11px] text-slate-500">
                <ShieldCheck className="w-4 h-4 text-[#0E7A3A] shrink-0" />
                <span>{t.modals.profile.storageNotice}</span>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.modals.profile.fullNameLabel} <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.modals.profile.fullNamePlaceholder}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#0E7A3A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.modals.profile.emailLabel} <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="operator@imari.rw"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#0E7A3A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.modals.profile.roleInputLabel} <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="Facility Operations Lead"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#0E7A3A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.modals.profile.phoneLabel}
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+250 788 123 456"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm tabular-nums text-slate-900 focus:outline-none focus:border-[#0E7A3A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.modals.profile.facilityInputLabel} <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={facility}
                  onChange={(e) => setFacility(e.target.value)}
                  placeholder="Kigali Central Composting Hub"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#0E7A3A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.modals.profile.bioInputLabel}
                </label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder={t.modals.profile.bioPlaceholder}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-[#0E7A3A] resize-none"
                />
              </div>

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setName(user.name);
                    setEmail(user.email);
                    setRole(user.role);
                    setFacility(user.facility);
                    setPhone(user.phone || '+250 788 123 456');
                    setBio(user.bio || '');
                    setPreviewAvatar(user.avatarUrl);
                    setErrorKey(null);
                    setIsEditing(false);
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#0E7A3A] hover:bg-[#0B632E] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{t.common.saveChanges}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
