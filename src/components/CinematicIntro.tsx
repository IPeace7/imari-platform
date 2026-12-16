import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  MapPin,
  Briefcase,
  UserCheck,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import { ImariLogo } from './ImariLogo';
import { LanguageSelector } from './LanguageSelector';
import { formatMsg, useLanguage } from '../i18n/LanguageContext';
import { CompanyRegistration } from '../types';

interface CinematicIntroProps {
  initialRegistration: CompanyRegistration | null;
  onComplete: (registration: CompanyRegistration) => void;
  onSkipToLogin: () => void;
}

type IntroStage = 'logo' | 'company' | 'entering';
type ValidationKey = 'selectCompanyChoice' | 'companyNameRequired' | null;

export const CinematicIntro: React.FC<CinematicIntroProps> = ({
  initialRegistration,
  onComplete,
  onSkipToLogin,
}) => {
  const { t } = useLanguage();
  const [stage, setStage] = useState<IntroStage>('logo');
  const [logoSettled, setLogoSettled] = useState(false);

  const [worksInCompany, setWorksInCompany] = useState<boolean | null>(
    initialRegistration ? initialRegistration.worksInCompany : null
  );
  const [companyName, setCompanyName] = useState(initialRegistration?.companyName ?? '');
  const [companyRole, setCompanyRole] = useState(initialRegistration?.companyRole ?? '');
  const [sectorOrCity, setSectorOrCity] = useState(
    initialRegistration?.sectorOrCity || 'Kigali, Rwanda'
  );
  const [validationErrorKey, setValidationErrorKey] = useState<ValidationKey>(null);

  // Stage 1: Animated IMARI logo starts at large scale and transitions smoothly to compact scale, then reveals Stage 2
  useEffect(() => {
    if (stage !== 'logo') return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const shrinkTimer = window.setTimeout(() => {
      setLogoSettled(true);
    }, prefersReducedMotion ? 120 : 420);

    const nextStageTimer = window.setTimeout(() => {
      setStage('company');
    }, prefersReducedMotion ? 750 : 2050);

    return () => {
      window.clearTimeout(shrinkTimer);
      window.clearTimeout(nextStageTimer);
    };
  }, [stage]);

  const replayAnimation = () => {
    setLogoSettled(false);
    setStage('logo');
  };

  const handleSubmitCompanyStep = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationErrorKey(null);

    if (worksInCompany === null) {
      setValidationErrorKey('selectCompanyChoice');
      return;
    }

    if (worksInCompany && companyName.trim().length < 2) {
      setValidationErrorKey('companyNameRequired');
      return;
    }

    const registration: CompanyRegistration = {
      worksInCompany,
      companyName: worksInCompany ? companyName.trim() : '',
      companyRole: worksInCompany ? companyRole.trim() || 'Team Member' : 'Independent Visitor',
      sectorOrCity: sectorOrCity.trim() || 'Kigali, Rwanda',
      registeredAt: new Date().toISOString(),
    };

    // Stage 3: Smooth transition beat into Landing Page
    setStage('entering');
    window.setTimeout(() => {
      onComplete(registration);
    }, 520);
  };

  const validationError =
    validationErrorKey === 'selectCompanyChoice'
      ? t.intro.errSelectCompanyChoice
      : validationErrorKey === 'companyNameRequired'
      ? t.intro.errCompanyNameRequired
      : '';

  return (
    <div
      className="min-h-screen w-full relative overflow-hidden flex flex-col items-center justify-center px-4 py-8 sm:px-6"
      style={{
        background:
          'radial-gradient(circle at 50% 48%, #FFFFFF 0%, #FFFFFF 34%, rgba(236, 250, 241, 0.85) 72%, rgba(220, 245, 229, 0.65) 100%)',
      }}
    >
      {/* Subtle architectural grid aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            'radial-gradient(rgba(14, 122, 58, 0.14) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          maskImage: 'radial-gradient(circle at 50% 48%, transparent 24%, black 70%)',
          WebkitMaskImage: 'radial-gradient(circle at 50% 48%, transparent 24%, black 70%)',
        }}
      />

      {stage === 'logo' && (
        <div className="absolute top-5 right-5 z-20">
          <LanguageSelector variant="light" />
        </div>
      )}

      <AnimatePresence mode="wait">
        {/* STAGE 1: ANIMATED LOGO INTRO */}
        {stage === 'logo' && (
          <motion.div
            key="intro-stage-logo"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] } }}
            className="relative z-10 flex flex-col items-center justify-center text-center min-h-[340px]"
          >
            <motion.div
              initial={{ scale: 1.85, y: 12 }}
              animate={logoSettled ? { scale: 1, y: 0 } : { scale: 1.85, y: 12 }}
              transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
              className="origin-center"
            >
              <ImariLogo variant="light-vector" size="md" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={logoSettled ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
              transition={{ duration: 0.55, delay: 0.2 }}
              className="mt-6 space-y-1.5"
            >
              <p className="text-xs font-bold tracking-[0.2em] text-[#0E7A3A] uppercase">
                {t.intro.brandTagline}
              </p>
              <p className="text-sm text-slate-500 font-medium">
                {t.intro.brandSubtagline}
              </p>
            </motion.div>
          </motion.div>
        )}

        {/* STAGE 2: WELCOME & COMPANY IDENTIFICATION */}
        {stage === 'company' && (
          <motion.div
            key="intro-stage-company"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-[560px]"
          >
            <div className="bg-white rounded-3xl border border-emerald-100/90 shadow-[0_20px_60px_rgba(13,74,39,0.09)] p-6 sm:p-9">
              {/* Header with compact logo & replay trigger */}
              <div className="flex items-center justify-between gap-3 pb-5 border-b border-slate-100">
                <ImariLogo className="h-8" />
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <LanguageSelector variant="light" />
                  <button
                    type="button"
                    onClick={replayAnimation}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                    title={t.intro.replay}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{t.intro.replay}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onSkipToLogin}
                    className="text-xs font-semibold text-[#0E7A3A] hover:underline cursor-pointer whitespace-nowrap"
                  >
                    {t.intro.signIn}
                  </button>
                </div>
              </div>

              {/* Welcome Title & Company Question */}
              <div className="mt-6 space-y-2">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase text-[#0E7A3A]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{t.intro.welcomeBadge}</span>
                </div>
                <h1 className="text-2xl sm:text-[26px] font-extrabold text-slate-900 tracking-tight leading-snug">
                  {t.intro.companyQuestion}
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  {t.intro.companyQuestionSubtitle}
                </p>
              </div>

              <form onSubmit={handleSubmitCompanyStep} className="mt-6 space-y-5" noValidate>
                {/* Yes / No Choice Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <button
                    type="button"
                    onClick={() => {
                      setWorksInCompany(true);
                      setValidationErrorKey(null);
                    }}
                    aria-pressed={worksInCompany === true}
                    className={`text-left p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-start gap-3 ${
                      worksInCompany === true
                        ? 'border-[#0E7A3A] bg-[#EFFAF2] shadow-xs'
                        : 'border-slate-200 hover:border-emerald-300 bg-white'
                    }`}
                  >
                    <span
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        worksInCompany === true
                          ? 'bg-[#0E7A3A] text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <Building2 className="w-4 h-4" />
                    </span>
                    <div>
                      <div className="text-sm font-bold text-slate-900">{t.intro.yesTitle}</div>
                      <div className="text-[11.5px] text-slate-500 mt-0.5 leading-snug">
                        {t.intro.yesDesc}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setWorksInCompany(false);
                      setValidationErrorKey(null);
                    }}
                    aria-pressed={worksInCompany === false}
                    className={`text-left p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-start gap-3 ${
                      worksInCompany === false
                        ? 'border-[#0E7A3A] bg-[#EFFAF2] shadow-xs'
                        : 'border-slate-200 hover:border-emerald-300 bg-white'
                    }`}
                  >
                    <span
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        worksInCompany === false
                          ? 'bg-[#0E7A3A] text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <UserCheck className="w-4 h-4" />
                    </span>
                    <div>
                      <div className="text-sm font-bold text-slate-900">{t.intro.noTitle}</div>
                      <div className="text-[11.5px] text-slate-500 mt-0.5 leading-snug">
                        {t.intro.noDesc}
                      </div>
                    </div>
                  </button>
                </div>

                {/* Conditional Company Form when YES is selected */}
                {worksInCompany === true && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    transition={{ duration: 0.25 }}
                    className="space-y-3.5 pt-1"
                  >
                    <div>
                      <label
                        htmlFor="intro-company-name"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        {t.intro.companyNameLabel} <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="intro-company-name"
                          type="text"
                          value={companyName}
                          onChange={(e) => {
                            setCompanyName(e.target.value);
                            if (validationErrorKey) setValidationErrorKey(null);
                          }}
                          placeholder={t.intro.companyNamePlaceholder}
                          className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0E7A3A] focus:ring-2 focus:ring-emerald-600/10"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="intro-company-role"
                          className="block text-xs font-semibold text-slate-700 mb-1.5"
                        >
                          {t.intro.roleLabel}
                        </label>
                        <div className="relative">
                          <Briefcase className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            id="intro-company-role"
                            type="text"
                            value={companyRole}
                            onChange={(e) => setCompanyRole(e.target.value)}
                            placeholder={t.intro.rolePlaceholder}
                            className="w-full h-10.5 pl-10 pr-3 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0E7A3A]"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="intro-company-city"
                          className="block text-xs font-semibold text-slate-700 mb-1.5"
                        >
                          {t.intro.locationLabel}
                        </label>
                        <div className="relative">
                          <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            id="intro-company-city"
                            type="text"
                            value={sectorOrCity}
                            onChange={(e) => setSectorOrCity(e.target.value)}
                            placeholder={t.intro.locationPlaceholder}
                            className="w-full h-10.5 pl-10 pr-3 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0E7A3A]"
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Individual Path Confirmation when NO is selected */}
                {worksInCompany === false && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="rounded-2xl bg-emerald-50/75 border border-emerald-200/80 p-4 flex items-start gap-3"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#0E7A3A] shrink-0 mt-0.5" />
                    <div className="text-xs text-slate-700 leading-relaxed">
                      <span className="font-semibold text-slate-900">
                        {t.intro.individualAccessTitle}
                      </span>{' '}
                      {t.intro.individualAccessDesc}
                    </div>
                  </motion.div>
                )}

                {validationError && (
                  <div
                    role="alert"
                    className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700"
                  >
                    {validationError}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full h-12 rounded-full bg-[#0D4A27] hover:bg-[#09381D] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
                >
                  <span>{t.intro.continueBtn}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>
          </motion.div>
        )}

        {/* STAGE 3: SMOOTH TRANSITION TO LANDING PAGE */}
        {stage === 'entering' && (
          <motion.div
            key="intro-stage-entering"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="relative z-10 text-center space-y-3"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#0E7A3A] text-white flex items-center justify-center mx-auto shadow-md">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-extrabold text-slate-900">
              {worksInCompany && companyName.trim()
                ? formatMsg(t.intro.enteringNamed, { name: companyName.trim() })
                : t.intro.enteringDefault}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              {t.intro.enteringSub}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
