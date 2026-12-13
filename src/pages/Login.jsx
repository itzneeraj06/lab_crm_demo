import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Microscope, ShieldCheck, Building } from 'lucide-react'
import { useStore } from '../store/Store'

const DEMO = [
  { label: 'Main Lab (Super Admin)', sub: 'Apex Diagnostics', email: 'admin@apex.test', password: 'admin123', icon: ShieldCheck },
  { label: 'Partner Lab', sub: 'CarePlus Pathology', email: 'careplus@lab.test', password: 'lab123', icon: Building },
  { label: 'Partner Lab', sub: 'Shree Sai Diagnostics', email: 'shreesai@lab.test', password: 'lab123', icon: Building },
]

export default function Login() {
  const { login } = useStore()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const submit = (e, em = email, pw = password) => {
    e?.preventDefault()
    const err = login(em, pw)
    if (err) setError(err)
    else navigate('/')
  }

  return (
    <div className="flex min-h-full">
      <div className="hidden flex-1 flex-col justify-between bg-gradient-to-br from-brand-700 to-brand-900 p-12 text-white lg:flex">
        <div className="flex items-center gap-3 text-lg font-semibold"><div className="rounded-lg bg-white/15 p-2"><Microscope size={22} /></div> LabLink CRM</div>
        <div>
          <h1 className="text-4xl font-semibold leading-tight">One network for your<br />main lab and partner labs.</h1>
          <p className="mt-4 max-w-md text-brand-100">Manage customers, test bookings, sample collection requests and reports, and send reports to customers on WhatsApp.</p>
        </div>
        <div className="text-sm text-brand-200">© 2026 LabLink CRM</div>
      </div>
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <h2 className="text-2xl font-semibold text-slate-900">Sign in</h2>
          <p className="mt-1 text-sm text-slate-500">Use the credentials provided by your main lab.</p>
          <form onSubmit={submit} className="mt-6 space-y-4">
            <div><label className="label">Email</label><input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
            <div><label className="label">Password</label><input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
            {error && <div className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>}
            <button className="btn-primary w-full py-2.5">Sign in</button>
          </form>
          <div className="mt-8">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Demo logins</div>
            <div className="space-y-2">
              {DEMO.map((d) => (
                <button key={d.email} onClick={() => submit(null, d.email, d.password)} className="card flex w-full items-center gap-3 p-3 text-left transition hover:border-brand-300 hover:bg-brand-50/40">
                  <d.icon size={18} className="text-brand-600" />
                  <div className="flex-1"><div className="text-sm font-medium text-slate-800">{d.label}</div><div className="text-xs text-slate-500">{d.sub} · {d.email}</div></div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
