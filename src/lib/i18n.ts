import type { Locale, LocalizedText } from '../types/database';

export const DEFAULT_LOCALE: Locale = 'fr';
export const SUPPORTED_LOCALES: readonly Locale[] = ['fr', 'en'] as const;

export function createLocalizedText(fr = '', en = ''): LocalizedText {
  return { fr, en };
}

/**
 * Resolves a bilingual { fr, en } field with safe fallback to the secondary
 * language if the requested translation is empty.
 */
export function getLocalizedText(
  value: LocalizedText | string | null | undefined,
  locale: Locale = DEFAULT_LOCALE
): string {
  if (!value) return '';
  if (typeof value === 'string') return value;

  const primary = value[locale]?.trim();
  if (primary) return primary;

  const fallbackLocale: Locale = locale === 'fr' ? 'en' : 'fr';
  return value[fallbackLocale]?.trim() || '';
}

export function hasMissingTranslation(value: LocalizedText | null | undefined): {
  missingFr: boolean;
  missingEn: boolean;
} {
  return {
    missingFr: !value?.fr?.trim(),
    missingEn: !value?.en?.trim(),
  };
}

export function getInitialLocale(): Locale {
  if (typeof window === 'undefined') return DEFAULT_LOCALE;
  const params = new URLSearchParams(window.location.search);
  const queryLang = params.get('lang');
  if (queryLang === 'fr' || queryLang === 'en') return queryLang;

  const stored = window.localStorage.getItem('portfolio_locale');
  if (stored === 'fr' || stored === 'en') return stored;

  return DEFAULT_LOCALE;
}
