import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface LanguageSelectorProps {
  variant?: 'light' | 'glass';
  showFullName?: boolean;
  align?: 'left' | 'right';
  className?: string;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  variant = 'light',
  showFullName = false,
  align = 'right',
  className = '',
}) => {
  const { language, setLanguage, languages, currentLanguageMeta, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const triggerStyles =
    variant === 'glass'
      ? 'bg-white/15 hover:bg-white/25 text-white border-white/25 backdrop-blur-sm'
      : 'bg-[#EFF3F0] hover:bg-[#E4ECE6] text-[#121614] border-[#DCE5DF]';

  return (
    <div ref={rootRef} className={`relative inline-block ${className}`}>
      <button
        type="button"
        data-testid="language-selector"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={t.common.selectLanguage}
        aria-expanded={open}
        aria-haspopup="listbox"
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[12px] font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap ${triggerStyles}`}
      >
        <Globe className="w-3.5 h-3.5 shrink-0 opacity-85" />
        <span>{showFullName ? currentLanguageMeta.nativeName : currentLanguageMeta.shortLabel}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 opacity-75 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={t.common.languageLabel}
          className={`absolute top-full mt-2 w-44 rounded-xl bg-white border border-[#DCE5DF] shadow-[0_14px_34px_rgba(12,26,18,0.14)] py-1.5 z-50 ${
            align === 'left' ? 'left-0' : 'right-0'
          }`}
        >
          <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#6A756E]">
            {t.common.selectLanguage}
          </div>
          {languages.map((item) => {
            const isSelected = item.code === language;
            return (
              <button
                key={item.code}
                type="button"
                role="option"
                aria-selected={isSelected}
                data-lang-option={item.code}
                onClick={() => {
                  setLanguage(item.code);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 text-left text-[13px] transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#EEF6F1] text-[#285E31] font-semibold'
                    : 'text-[#1E2521] hover:bg-[#F5F8F6] font-medium'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span className="inline-flex items-center justify-center w-6 h-5 rounded bg-[#EFF3F0] text-[10px] font-bold text-[#285E31] shrink-0">
                    {item.shortLabel}
                  </span>
                  <span className="truncate">{item.nativeName}</span>
                </span>
                {isSelected && <Check className="w-3.5 h-3.5 text-[#31813A] shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
