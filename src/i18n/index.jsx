import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import ar from './locales/ar'
import hi from './locales/hi'
import fr from './locales/fr'
import es from './locales/es'
import zh from './locales/zh'
import pt from './locales/pt'
import { setFormatPrefs } from '../utils/helpers'

/**
 * Lightweight i18n: the English text itself is the translation key.
 *   t('Customers')                       -> "العملاء"
 *   t('Welcome back, {name}', { name })  -> interpolated
 * Missing keys fall back to English, so nothing ever renders blank.
 */
export const LANGUAGES = [
  { code: 'en', label: 'English', native: 'English', dir: 'ltr', locale: 'en-GB' },
  { code: 'ar', label: 'Arabic', native: 'العربية', dir: 'rtl', locale: 'ar' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी', dir: 'ltr', locale: 'hi-IN' },
  { code: 'fr', label: 'French', native: 'Français', dir: 'ltr', locale: 'fr-FR' },
  { code: 'es', label: 'Spanish', native: 'Español', dir: 'ltr', locale: 'es-ES' },
  { code: 'zh', label: 'Chinese', native: '中文', dir: 'ltr', locale: 'zh-CN' },
  { code: 'pt', label: 'Portuguese', native: 'Português', dir: 'ltr', locale: 'pt-BR' },
]

export const CURRENCIES = [
  { code: 'INR', label: 'Indian Rupee (₹)' },
  { code: 'SDG', label: 'Sudanese Pound (SDG)' },
  { code: 'USD', label: 'US Dollar ($)' },
  { code: 'EUR', label: 'Euro (€)' },
  { code: 'AED', label: 'UAE Dirham (AED)' },
  { code: 'SAR', label: 'Saudi Riyal (SAR)' },
  { code: 'EGP', label: 'Egyptian Pound (EGP)' },
]

export const DIAL_CODES = [
  { code: '91', label: 'India (+91)' },
  { code: '249', label: 'Sudan (+249)' },
  { code: '20', label: 'Egypt (+20)' },
  { code: '971', label: 'UAE (+971)' },
  { code: '966', label: 'Saudi Arabia (+966)' },
  { code: '211', label: 'South Sudan (+211)' },
  { code: '1', label: 'USA / Canada (+1)' },
  { code: '44', label: 'United Kingdom (+44)' },
]

const DICTS = { en: {}, ar, hi, fr, es, zh, pt }
const PREF_KEY = 'labcrm-prefs-v1'
const I18nCtx = createContext(null)

const readPrefs = () => {
  try { return { lang: 'en', currency: 'INR', dialCode: '91', ...JSON.parse(localStorage.getItem(PREF_KEY) || '{}') } } catch { return { lang: 'en', currency: 'INR', dialCode: '91' } }
}

export function I18nProvider({ children }) {
  const [prefs, setPrefs] = useState(readPrefs)
  const meta = LANGUAGES.find((l) => l.code === prefs.lang) || LANGUAGES[0]

  // Formatting helpers (dates, money) read module-level prefs; set them synchronously on render.
  setFormatPrefs({ locale: meta.locale, currency: prefs.currency, dialCode: prefs.dialCode })

  useEffect(() => {
    localStorage.setItem(PREF_KEY, JSON.stringify(prefs))
    document.documentElement.lang = meta.code
    document.documentElement.dir = meta.dir
  }, [prefs, meta])

  const t = useCallback((key, vars) => {
    let s = DICTS[meta.code]?.[key] ?? key
    if (vars) s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`))
    return s
  }, [meta.code])

  const value = useMemo(() => ({
    t, lang: meta.code, dir: meta.dir, locale: meta.locale, isRtl: meta.dir === 'rtl', currency: prefs.currency, dialCode: prefs.dialCode,
    setLang: (lang) => setPrefs((p) => ({ ...p, lang })),
    setCurrency: (currency) => setPrefs((p) => ({ ...p, currency })),
    setDialCode: (dialCode) => setPrefs((p) => ({ ...p, dialCode })),
  }), [t, meta, prefs.currency, prefs.dialCode])

  return <I18nCtx.Provider value={value}>{children}</I18nCtx.Provider>
}

export const useI18n = () => useContext(I18nCtx)
export const useT = () => useContext(I18nCtx).t
