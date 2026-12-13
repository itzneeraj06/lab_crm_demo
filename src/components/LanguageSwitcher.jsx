import { useEffect, useRef, useState } from 'react'
import { Globe, Check, ChevronDown } from 'lucide-react'
import { useI18n, LANGUAGES } from '../i18n'

/** Compact language picker. `up` opens the menu upwards (for the sidebar footer). */
export default function LanguageSwitcher({ up = false, className = '' }) {
  const { lang, setLang, t } = useI18n()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const current = LANGUAGES.find((l) => l.code === lang)

  useEffect(() => {
    if (!open) return
    const close = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc) }
  }, [open])

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button type="button" onClick={() => setOpen(!open)} aria-haspopup="listbox" aria-expanded={open} aria-label={t('Language')}
        className="flex w-full items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50">
        <Globe size={15} className="text-brand-600" />
        <span className="flex-1 text-start">{current.native}</span>
        <ChevronDown size={14} className={`text-slate-400 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul role="listbox" className={`card absolute z-50 w-full min-w-44 overflow-hidden py-1 shadow-lg ${up ? 'bottom-full mb-1' : 'top-full mt-1'} end-0`}>
          {LANGUAGES.map((l) => (
            <li key={l.code}>
              <button type="button" role="option" aria-selected={l.code === lang} onClick={() => { setLang(l.code); setOpen(false) }}
                className={`flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-slate-50 ${l.code === lang ? 'font-semibold text-brand-700' : 'text-slate-700'}`}>
                <span className="w-4">{l.code === lang && <Check size={15} strokeWidth={3} />}</span>
                <span className="flex-1 text-start" dir={l.dir}>{l.native}</span>
                <span className="text-xs text-slate-400">{t(l.label)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
