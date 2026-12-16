import React, { useState } from 'react';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  ArrowRight,
  Recycle,
  RefreshCw,
  ArrowLeft,
} from 'lucide-react';
import { ImariLogo } from '../components/ImariLogo';
import { LanguageSelector } from '../components/LanguageSelector';
import { useLanguage } from '../i18n/LanguageContext';
import { TranslationSchema } from '../i18n/types';
import { AppRoute, CompanyRegistration } from '../types';
import { AuthResult } from '../services/authService';

interface AuthPageProps {
  mode: 'login' | 'signup';
  onSwitchMode: (mode: 'login' | 'signup') => void;
  onLogin: (params: { email: string; password: string; rememberMe: boolean }) => Promise<AuthResult>;
  onSignUp: (params: { name: string; email: string; password: string }) => Promise<AuthResult>;
  onGoogleAuth: () => Promise<AuthResult>;
  onForgotPassword?: (email: string) => Promise<boolean>;
  onNavigate: (route: AppRoute) => void;
  authRedirectNotice?: string | null;
  companyRegistration?: CompanyRegistration | null;
}

type AuthErrorKey = keyof TranslationSchema['auth']['errors'];

export const AuthPage: React.FC<AuthPageProps> = ({
  mode,
  onSwitchMode,
  onLogin,
  onSignUp,
  onGoogleAuth,
  onForgotPassword,
  onNavigate,
  authRedirectNotice,
  companyRegistration,
}) => {
  const { t } = useLanguage();
  const isLogin = mode === 'login';

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorKey, setErrorKey] = useState<AuthErrorKey | null>(null);
  const [fallbackError, setFallbackError] = useState('');
  const [forgotSent, setForgotSent] = useState(false);
  const [info, setInfo] = useState('');

  const error = errorKey ? t.auth.errors[errorKey] : fallbackError;

  const clearErrors = () => {
    setErrorKey(null);
    setFallbackError('');
    setInfo('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    clearErrors();
    setForgotSent(false);

    if (!isLogin && fullName.trim().length < 2) {
      setErrorKey('nameRequired');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrorKey('invalidEmail');
      return;
    }
    if (password.length < 8) {
      setErrorKey('passwordMin');
      return;
    }
    if (!isLogin && password !== confirmPassword) {
      setErrorKey('passwordsMismatch');
      return;
    }
    if (!isLogin && !agreeTerms) {
      setErrorKey('agreeTerms');
      return;
    }

    setSubmitting(true);
    try {
      const result = isLogin
        ? await onLogin({ email: email.trim(), password, rememberMe })
        : await onSignUp({ name: fullName.trim(), email: email.trim(), password });

      if (!result.ok) {
        if (result.errorCode && result.errorCode in t.auth.errors) {
          setErrorKey(result.errorCode);
        } else if (result.error) {
          setFallbackError(result.error);
        } else {
          setErrorKey('genericFailed');
        }
      } else if (result.pendingVerification) {
        setInfo(t.auth.verifyEmailSent);
        setPassword('');
        setConfirmPassword('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      setErrorKey('invalidEmail');
      return;
    }
    clearErrors();
    const sent = onForgotPassword ? await onForgotPassword(email.trim()) : false;
    if (sent) {
      setForgotSent(true);
    } else {
      setFallbackError(t.auth.errors.genericFailed);
    }
  };

  const handleGoogle = async () => {
    if (submitting) return;
    clearErrors();
    setSubmitting(true);
    try {
      const result = await onGoogleAuth();
      if (!result.ok) {
        if (result.errorCode && result.errorCode in t.auth.errors) {
          setErrorKey(result.errorCode);
        } else if (result.error) {
          setFallbackError(result.error);
        } else {
          setErrorKey('googleFailed');
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-white flex flex-col lg:flex-row relative overflow-hidden">
      {/* Top-right sweeping green corner accent matching Figma */}
      <svg
        className="hidden lg:block pointer-events-none absolute top-0 right-0 w-36 h-44 z-10"
        viewBox="0 0 140 180"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="topRightCornerGreen" x1="0" y1="0" x2="140" y2="180" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0C6B2E" />
            <stop offset="100%" stopColor="#043D1A" />
          </linearGradient>
        </defs>
        <path d="M140 0H20C55 58 88 112 140 160V0Z" fill="url(#topRightCornerGreen)" />
        <path d="M140 0H65C92 42 115 80 140 112V0Z" fill="#22C55E" fillOpacity="0.18" />
      </svg>

      {/* Left Curved Green Brand Panel (48% desktop split matching image_2ccb4146.png & image_16e992cc.png) */}
      <div className="relative lg:w-[49%] text-white px-8 py-12 sm:px-14 lg:px-16 lg:py-14 flex flex-col justify-between overflow-hidden shrink-0">
        {/* Base bright-to-deep emerald backdrop */}
        <div
          className="absolute inset-0 bg-gradient-to-br from-[#62C435] via-[#0B6A2A] to-[#033B18]"
          aria-hidden="true"
        />

        {/* Layered organic sweeping green shapes + pale-mint bottom-left wave */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 600 800"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="topLeftLimeGlow" cx="10%" cy="6%" r="50%">
              <stop offset="0%" stopColor="#84D43B" stopOpacity="0.88" />
              <stop offset="52%" stopColor="#1E9E42" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#064E27" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="innerDeepDome" x1="0" y1="0" x2="520" y2="760" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#085A26" stopOpacity="0.86" />
              <stop offset="55%" stopColor="#0C7431" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#033A17" stopOpacity="0.88" />
            </linearGradient>
            <linearGradient id="midArcSweep" x1="100" y1="300" x2="540" y2="750" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#22A84D" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#043D1A" stopOpacity="0.52" />
            </linearGradient>
            <linearGradient id="bottomRibbonMint" x1="0" y1="680" x2="380" y2="800" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E6FBE9" stopOpacity="0.96" />
              <stop offset="70%" stopColor="#C8F2D1" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#6EE787" stopOpacity="0.25" />
            </linearGradient>
          </defs>

          {/* Soft lime corner wash */}
          <rect width="600" height="800" fill="url(#topLeftLimeGlow)" />

          {/* Sweeping darker green dome leaving top-left lime wedge visible */}
          <path
            d="M0 190 C90 45 270 -10 520 20 L600 800 H0 Z"
            fill="url(#innerDeepDome)"
          />

          {/* Overlapping diagonal emerald curve across lower half */}
          <path
            d="M35 670 C190 470 430 430 580 300 L600 800 H0 Z"
            fill="url(#midArcSweep)"
          />

          {/* Deep lower-right emerald shadow curve */}
          <path
            d="M0 715 C190 700 390 595 575 395 L600 800 H0 Z"
            fill="#04471E"
            fillOpacity="0.58"
          />

          {/* Bright lime-mint accent rim above pale mint bottom-left wave */}
          <path
            d="M0 648 C135 675 260 735 370 800 H0 Z"
            fill="#4ADE80"
            fillOpacity="0.45"
          />

          {/* Signature pale-mint wave at bottom-left corner */}
          <path
            d="M0 688 C125 690 235 738 335 800 H0 Z"
            fill="url(#bottomRibbonMint)"
          />
        </svg>

        {/* Convex white mask on the right edge creating the exact rounded split */}
        <svg
          className="hidden lg:block absolute inset-y-0 right-0 h-full w-32 text-white pointer-events-none translate-x-[1px]"
          viewBox="0 0 120 800"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M120 0 H0 C132 185 132 615 8 800 H120 Z" fill="currentColor" />
        </svg>

        {/* Top discreet Back to Home link + Language Selector */}
        <div className="relative z-20 flex items-center justify-between gap-3 lg:pr-20">
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-100/80 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t.auth.backToHome}</span>
          </button>
          <LanguageSelector variant="glass" />
        </div>

        {/* Main Centered Large Logo + Typography + Icons Block */}
        <div className="relative z-10 my-12 lg:my-auto max-w-[520px] pr-4 lg:pr-10">
          {isLogin ? (
            <div className="space-y-5">
              <button
                type="button"
                onClick={() => onNavigate('landing')}
                className="block cursor-pointer focus:outline-none text-left"
                aria-label="IMARI"
              >
                <ImariLogo variant="auth-dark-bg" size="lg" />
              </button>

              <h1 className="text-4xl sm:text-[42px] xl:text-[48px] font-extrabold leading-[1.08] tracking-tight">
                {t.auth.welcomeWord} <span className="text-[#5CE686]">{t.auth.backWord}</span>
              </h1>

              <p className="text-base sm:text-[18.5px] text-white/90 leading-[1.55] max-w-[330px] font-normal">
                {t.auth.loginHeroSub}
              </p>

              <div className="pt-2">
                <div className="w-20 h-[2.5px] bg-white/85 rounded-full" />
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <button
                type="button"
                onClick={() => onNavigate('landing')}
                className="block cursor-pointer focus:outline-none text-left"
                aria-label="IMARI"
              >
                <ImariLogo variant="auth-dark-bg" size="lg" />
              </button>

              <div className="space-y-3.5">
                <h1 className="text-3xl sm:text-[38px] xl:text-[42px] font-extrabold leading-[1.12] tracking-tight">
                  {t.auth.signupHeroLine1} <br />
                  <span>
                    {t.auth.signupHeroPrefix}{' '}
                    <span className="text-[#6EE787] drop-shadow-[0_0_16px_rgba(110,231,135,0.28)]">
                      {t.auth.signupHeroHighlight}
                    </span>
                  </span>
                </h1>
                <p className="text-base sm:text-[18px] text-white/90 leading-relaxed max-w-[320px]">
                  {t.auth.signupHeroSub}
                </p>
                <div className="pt-1.5">
                  <div className="w-24 h-[2.5px] bg-white/85 rounded-full" />
                </div>
              </div>

              <div className="grid grid-cols-3 pt-4">
                <div className="flex flex-col items-center text-center px-2 border-r border-white/25 space-y-2.5">
                  <Recycle className="w-8 h-8 text-[#4ADE80]" strokeWidth={2} />
                  <div className="text-[13px] font-medium text-white/95 leading-snug">
                    {t.auth.pillarReduceLine1} <br />
                    {t.auth.pillarReduceLine2}
                  </div>
                </div>
                <div className="flex flex-col items-center text-center px-2 border-r border-white/25 space-y-2.5">
                  <svg
                    viewBox="0 0 32 32"
                    fill="none"
                    className="w-8 h-8 text-[#4ADE80]"
                    aria-hidden="true"
                  >
                    <path
                      d="M15.5 26C15.5 26 15.5 14 25.5 7C25.5 7 25.5 19 15.5 26Z"
                      fill="currentColor"
                    />
                    <path
                      d="M14.5 25C14.5 25 14.5 15.5 6.5 11C6.5 11 6.5 20.5 14.5 25Z"
                      fill="currentColor"
                      fillOpacity="0.88"
                    />
                  </svg>
                  <div className="text-[13px] font-medium text-white/95 leading-snug">
                    {t.auth.pillarRecoverLine1} <br />
                    {t.auth.pillarRecoverLine2}
                  </div>
                </div>
                <div className="flex flex-col items-center text-center px-2 space-y-2.5">
                  <RefreshCw className="w-8 h-8 text-[#4ADE80]" strokeWidth={2} />
                  <div className="text-[13px] font-medium text-white/95 leading-snug">
                    {t.auth.pillarCircularLine1} <br />
                    {t.auth.pillarCircularLine2}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="relative z-10 h-6" aria-hidden="true" />
      </div>

      {/* Right White Authentication Panel */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-10 sm:px-12 relative z-10">
        <div className="w-full max-w-[420px]">
          {/* Top Tabs */}
          <div className="grid grid-cols-2 border-b border-slate-200 mb-8">
            <button
              type="button"
              onClick={() => {
                clearErrors();
                setForgotSent(false);
                setPassword('');
                setConfirmPassword('');
                onSwitchMode('login');
              }}
              className={`pb-3 text-sm font-semibold text-center border-b-2 transition-colors cursor-pointer ${
                isLogin
                  ? 'border-[#15803D] text-[#15803D]'
                  : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              {t.auth.tabLogin}
            </button>
            <button
              type="button"
              onClick={() => {
                clearErrors();
                setForgotSent(false);
                setEmail('');
                setPassword('');
                setConfirmPassword('');
                onSwitchMode('signup');
              }}
              className={`pb-3 text-sm font-semibold text-center border-b-2 transition-colors cursor-pointer ${
                !isLogin
                  ? 'border-[#15803D] text-[#15803D]'
                  : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              {t.auth.tabSignup}
            </button>
          </div>

          <div className="mb-5">
            <h2 className="text-2xl font-extrabold text-slate-900">
              {isLogin ? t.auth.loginHeading : t.auth.signupHeading}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {isLogin ? t.auth.loginSubheading : t.auth.signupSubheading}
            </p>
          </div>

          {authRedirectNotice && (
            <div
              role="status"
              className="mb-4 rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs font-medium text-amber-800"
            >
              {authRedirectNotice}
            </div>
          )}

          {!isLogin && companyRegistration?.worksInCompany && companyRegistration.companyName && (
            <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs text-emerald-900">
              {t.auth.registeringOrgPrefix}{' '}
              <span className="font-bold">{companyRegistration.companyName}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder={t.auth.fullNamePlaceholder}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full h-11.5 pl-11 pr-4 rounded-full border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#15803D]"
                />
              </div>
            )}

            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                placeholder={t.auth.emailPlaceholder}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-11.5 pl-11 pr-4 rounded-full border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#15803D]"
              />
            </div>

            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder={t.auth.passwordPlaceholder}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11.5 pl-11 pr-11 rounded-full border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#15803D]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label={t.auth.passwordPlaceholder}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {!isLogin && (
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showConfirm ? 'text' : 'password'}
                  placeholder={t.auth.confirmPasswordPlaceholder}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full h-11.5 pl-11 pr-11 rounded-full border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#15803D]"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((p) => !p)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  aria-label={t.auth.confirmPasswordPlaceholder}
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            )}

            {isLogin ? (
              <div className="flex items-center justify-between text-xs pt-0.5 gap-2">
                <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#15803D] cursor-pointer"
                  />
                  <span>{t.auth.rememberMe}</span>
                </label>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="font-semibold text-[#15803D] hover:underline cursor-pointer text-right"
                >
                  {t.auth.forgotPassword}
                </button>
              </div>
            ) : (
              <label className="flex items-start gap-2 text-xs text-slate-600 cursor-pointer pt-0.5 leading-snug">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded accent-[#15803D] cursor-pointer shrink-0"
                />
                <span>
                  {t.auth.agreePrefix}{' '}
                  <span className="text-[#15803D] font-medium underline">
                    {t.auth.termsOfService}
                  </span>{' '}
                  {t.auth.agreeAnd}{' '}
                  <span className="text-[#15803D] font-medium underline">
                    {t.auth.privacyPolicy}
                  </span>
                </span>
              </label>
            )}

            {error && (
              <div className="rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}
            {forgotSent && (
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-medium text-emerald-800">
                {t.auth.forgotPasswordSent}
              </div>
            )}
            {info && (
              <div className="rounded-lg bg-sky-50 border border-sky-200 px-3.5 py-2 text-xs font-medium text-sky-800">
                {info}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11.5 rounded-full bg-[#15803D] hover:bg-[#116831] disabled:opacity-65 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>
                {submitting
                  ? isLogin
                    ? t.auth.submitLoggingIn
                    : t.auth.submitCreating
                  : isLogin
                  ? t.auth.submitLogin
                  : t.auth.submitSignup}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {isLogin && (
            <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-slate-50 border border-slate-200/75 px-3 py-2 text-[11px] text-slate-600">
              <span className="truncate">
                {t.auth.demoLabel}{' '}
                <span className="font-semibold text-slate-800">amina.uwase@imari.rw</span> /{' '}
                <span className="font-semibold text-slate-800">Imari@2026</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setEmail('amina.uwase@imari.rw');
                  setPassword('Imari@2026');
                  clearErrors();
                }}
                className="shrink-0 font-semibold text-[#15803D] hover:underline cursor-pointer"
              >
                {t.auth.useDemoBtn}
              </button>
            </div>
          )}

          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-slate-200" />
            <span className="text-xs text-slate-400">{t.auth.orDivider}</span>
            <div className="flex-1 h-px bg-slate-200" />
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={handleGoogle}
            className="w-full h-11.5 rounded-full border border-slate-200 hover:bg-slate-50 disabled:opacity-65 text-slate-700 text-sm font-medium inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span>{isLogin ? t.auth.continueGoogle : t.auth.signupGoogle}</span>
          </button>

          <p className="text-center text-xs text-slate-500 mt-6">
            {isLogin ? `${t.auth.noAccountPrompt} ` : `${t.auth.hasAccountPrompt} `}
            <button
              type="button"
              onClick={() => onSwitchMode(isLogin ? 'signup' : 'login')}
              className="font-semibold text-[#15803D] hover:underline cursor-pointer"
            >
              {isLogin ? t.auth.switchToSignup : t.auth.switchToLogin}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};
