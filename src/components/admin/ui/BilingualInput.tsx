import React, { useState } from 'react';
import type { LocalizedText } from '../../../types/database';
import { hasMissingTranslation } from '../../../lib/i18n';

interface BilingualInputProps {
  label: string;
  value: LocalizedText | null | undefined;
  onChange: (next: LocalizedText) => void;
  multiline?: boolean;
  rows?: number;
  placeholderFr?: string;
  placeholderEn?: string;
  required?: boolean;
  disabled?: boolean;
}

export const BilingualInput: React.FC<BilingualInputProps> = ({
  label,
  value,
  onChange,
  multiline = false,
  rows = 3,
  placeholderFr = 'Version française…',
  placeholderEn = 'English version…',
  required = false,
  disabled = false,
}) => {
  const [activeLang, setActiveLang] = useState<'fr' | 'en' | 'both'>('both');
  const current: LocalizedText = {
    fr: value?.fr ?? '',
    en: value?.en ?? '',
  };
  const { missingFr, missingEn } = hasMissingTranslation(current);

  const handleFieldChange = (lang: 'fr' | 'en', text: string) => {
    onChange({
      ...current,
      [lang]: text,
    });
  };

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="block text-xs font-medium text-white/75">
          {label}
          {required && <span className="text-[#e9c88f] ml-1">*</span>}
        </label>
        <div className="flex items-center gap-2">
          {(missingFr || missingEn) && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/25">
              {missingFr && missingEn
                ? 'FR & EN vides'
                : missingFr
                  ? 'FR manquant'
                  : 'EN manquant'}
            </span>
          )}
          <div className="inline-flex rounded border border-white/15 bg-[#111] text-[10px] overflow-hidden">
            {(['both', 'fr', 'en'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setActiveLang(mode)}
                className={`px-2 py-0.5 uppercase transition-colors ${
                  activeLang === mode
                    ? 'bg-[#b5762f] text-white font-medium'
                    : 'text-white/55 hover:text-white'
                }`}
              >
                {mode === 'both' ? 'FR+EN' : mode}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className={`grid gap-3 ${activeLang === 'both' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}>
        {(activeLang === 'both' || activeLang === 'fr') && (
          <div className="relative">
            <span className="absolute right-2.5 top-2 text-[10px] font-semibold uppercase tracking-wider text-white/35 pointer-events-none">
              FR
            </span>
            {multiline ? (
              <textarea
                rows={rows}
                disabled={disabled}
                value={current.fr}
                onChange={(e) => handleFieldChange('fr', e.target.value)}
                placeholder={placeholderFr}
                className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 pr-9 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#b5762f] disabled:opacity-60"
              />
            ) : (
              <input
                type="text"
                disabled={disabled}
                value={current.fr}
                onChange={(e) => handleFieldChange('fr', e.target.value)}
                placeholder={placeholderFr}
                className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 pr-9 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#b5762f] disabled:opacity-60"
              />
            )}
          </div>
        )}

        {(activeLang === 'both' || activeLang === 'en') && (
          <div className="relative">
            <span className="absolute right-2.5 top-2 text-[10px] font-semibold uppercase tracking-wider text-white/35 pointer-events-none">
              EN
            </span>
            {multiline ? (
              <textarea
                rows={rows}
                disabled={disabled}
                value={current.en}
                onChange={(e) => handleFieldChange('en', e.target.value)}
                placeholder={placeholderEn}
                className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 pr-9 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#b5762f] disabled:opacity-60"
              />
            ) : (
              <input
                type="text"
                disabled={disabled}
                value={current.en}
                onChange={(e) => handleFieldChange('en', e.target.value)}
                placeholder={placeholderEn}
                className="w-full bg-[#111] border border-white/20 rounded px-3 py-2 pr-9 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#b5762f] disabled:opacity-60"
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};
