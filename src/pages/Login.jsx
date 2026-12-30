import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ShieldCheck, Building } from 'lucide-react'
import { useStore } from '../store/Store'
import { useT } from '../i18n'
import LanguageSwitcher from '../components/LanguageSwitcher'

const DEMO = [
  { label: 'Main Lab (Super Admin)', sub: 'Marshall Medical Group', email: 'admin@marshall.test', password: 'admin123', icon: ShieldCheck },
  { label: 'Partner Lab', sub: 'CarePlus Pathology', email: 'careplus@lab.test', password: 'lab123', icon: Building },
  { label: 'Partner Lab', sub: 'Shree Sai Diagnostics', email: 'shreesai@lab.test', password: 'lab123', icon: Building },
]

export default function Login() {
  const { login } = useStore()
  const t = useT()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const submit = (e, em = email, pw = password) => {
    e?.preventDefault()
    const err = login(em, pw) // store returns English messages; translated on display
    if (err) setError(err)
    else navigate('/')
  }

  return (
    <div className="flex min-h-full">
      <div className="hidden flex-1 flex-col justify-between bg-gradient-to-br from-[#fffdf8] to-[#f3e8d2] p-12 text-slate-900 lg:flex">
        <img src="/logo-light.svg" alt="Marshall Medical Group" className="w-72" />
        <div>
          <h1 className="max-w-lg text-4xl font-semibold leading-tight">{t('One network for your main lab and partner labs.')}</h1>
          <p className="mt-4 max-w-md text-slate-600">{t('Manage customers, test bookings, sample collection requests and reports, and send reports to customers on WhatsApp.')}</p>
        </div>
        <div className="text-sm text-slate-500">© 2026 Marshall Medical Group</div>
      </div>
      <div className="relative flex flex-1 items-center justify-center p-6">
        <div className="absolute end-6 top-6 z-10 w-44"><LanguageSwitcher /></div>
        <div className="w-full max-w-sm">
          <img src="/logo-light.svg" alt="Marshall Medical Group" className="mb-8 w-52 lg:hidden" />
          <h2 className="text-2xl font-semibold text-slate-900">{t('Sign in')}</h2>
          <p className="mt-1 text-sm text-slate-500">{t('Use the credentials provided by your main lab.')}</p>
          <form onSubmit={submit} className="mt-6 space-y-4">
            <div><label className="label">{t('Email')}</label><input className="input" type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
            <div><label className="label">{t('Password')}</label><input className="input" type="password" dir="ltr" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
            {error && <div className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{t(error)}</div>}
            <button className="btn-primary w-full py-2.5">{t('Sign in')}</button>
          </form>
          <div className="mt-8">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">{t('Demo logins')}</div>
            <div className="space-y-2">
              {DEMO.map((d) => (
                <button key={d.email} onClick={() => submit(null, d.email, d.password)} className="card flex w-full items-center gap-3 p-3 text-start transition hover:border-brand-300 hover:bg-brand-50/40">
                  <d.icon size={18} className="text-brand-600" />
                  <div className="flex-1"><div className="text-sm font-medium text-slate-800">{t(d.label)}</div><div className="text-xs text-slate-500">{d.sub} · <span className="ltr">{d.email}</span></div></div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
