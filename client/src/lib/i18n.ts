import { ar } from './ar'

export type Lang = 'en' | 'ar'

const KEY = 'prexams.lang'

function detect(): Lang {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'ar' || saved === 'en') return saved
  } catch {
    /* storage unavailable */
  }
  return 'en'
}

/** The active language. It is fixed for the lifetime of the page; switching reloads. */
export const lang: Lang = detect()
export const isRtl = lang === 'ar'

export function setLang(next: Lang): void {
  try {
    localStorage.setItem(KEY, next)
  } catch {
    /* storage unavailable */
  }
  window.location.reload()
}

/** Apply direction and language to the document before the first render. */
export function applyDocumentLanguage(): void {
  document.documentElement.lang = lang
  document.documentElement.dir = isRtl ? 'rtl' : 'ltr'
}

/**
 * Translate a UI string. English text is the key; unknown keys fall back to English.
 * `{name}` placeholders are replaced from `vars`.
 */
export function t(key: string, vars?: Record<string, string | number>): string {
  const text = lang === 'ar' ? (ar[key] ?? key) : key
  if (!vars) return text
  return text.replace(/\{(\w+)\}/g, (_, k: string) => (k in vars ? String(vars[k]) : `{${k}}`))
}

/** Locale for dates. Latin digits are kept in Arabic so codes, years and counts stay consistent. */
export const dateLocale = lang === 'ar' ? 'ar-LB-u-nu-latn' : 'en'
