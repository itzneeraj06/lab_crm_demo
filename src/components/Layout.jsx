import { useEffect } from 'react'
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom'
import { LayoutDashboard, Users, FlaskConical, FileText, Building2, Inbox, UserCog, Receipt, Settings, LogOut, ClipboardList, Microscope, RotateCcw, CheckCircle2, AlertCircle, Send, BarChart3, Megaphone } from 'lucide-react'
import { useStore } from '../store/Store'
import { useT } from '../i18n'
import { Avatar } from './ui'
import LanguageSwitcher from './LanguageSwitcher'

export default function Layout() {
  const { user, lab, isMain, logout, toast, visibleRequests, resetData } = useStore()
  const t = useT()
  const navigate = useNavigate()
  const pending = visibleRequests.filter((r) => r.status === 'pending').length

  const nav = [
    { to: '/', label: t('Dashboard'), icon: LayoutDashboard, end: true },
    { to: '/analytics', label: t('Analytics & Reports'), icon: BarChart3 },
    { to: '/customers', label: t('Customers'), icon: Users },
    { to: '/bookings', label: t('Test Bookings'), icon: ClipboardList },
    { to: '/reports', label: t('Reports'), icon: FileText },
    { to: '/tests', label: isMain ? t('Test Catalog') : t('My Tests'), icon: FlaskConical },
    isMain
      ? { to: '/requests', label: t('Lab Requests'), icon: Inbox, badge: pending }
      : { to: '/requests', label: t('Main Lab Requests'), icon: Send },
    ...(isMain ? [
      { to: '/labs', label: t('Partner Labs'), icon: Building2 },
      { to: '/staff', label: t('Staff & Collection'), icon: UserCog },
    ] : []),
    { to: '/billing', label: t('Billing'), icon: Receipt },
    { to: '/marketing', label: t('Marketing'), icon: Megaphone },
    { to: '/settings', label: t('Settings'), icon: Settings },
  ]

  // Browser tab title: current section + app name (translated)
  const { pathname } = useLocation()
  const section = [...nav].sort((a, b) => b.to.length - a.to.length).find((n) => n.to === '/' ? pathname === '/' : pathname.startsWith(n.to))
  useEffect(() => { document.title = section ? `${section.label} · Marshall Medical Group` : 'Marshall Medical Group' }, [section])

  return (
    <div className="flex h-full">
      <aside className="no-print flex w-64 shrink-0 flex-col border-e border-slate-200 bg-white">
        <div className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-4">
          {isMain
            ? <img src="/favicon.svg" alt="" className="h-10 w-10 shrink-0" />
            : <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white"><Microscope size={20} /></div>}
          <div className="min-w-0">
            <div className="text-sm font-semibold leading-tight text-slate-900">{lab.name}</div>
            <div className={`text-[11px] font-medium uppercase ${isMain ? 'text-brand-600' : 'text-violet-600'}`}>{isMain ? t('Main Lab · Super Admin') : t('Partner Lab')}</div>
          </div>
        </div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end}
              className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}>
              <n.icon size={18} />
              <span className="flex-1">{n.label}</span>
              {n.badge > 0 && <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">{n.badge}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="space-y-1 border-t border-slate-100 p-3">
          <LanguageSwitcher up />
          <div className="flex items-center gap-2.5 rounded-lg px-2 py-2">
            <Avatar name={user.name} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium text-slate-800">{user.name}</div>
              <div className="truncate text-xs text-slate-500">{t(user.role)}</div>
            </div>
            <button title={t('Logout')} onClick={() => { logout(); navigate('/login') }} className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-rose-600"><LogOut size={17} /></button>
          </div>
          <button onClick={resetData} className="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-xs text-slate-400 hover:bg-slate-50 hover:text-slate-600"><RotateCcw size={13} /> {t('Reset demo data')}</button>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-7xl p-6 lg:p-8"><Outlet /></div>
      </main>
      {toast && (
        <div key={toast.id} role="status" className={`no-print fixed bottom-5 end-5 z-[60] flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium text-white shadow-lg ${toast.type === 'error' ? 'bg-rose-600' : 'bg-slate-900'}`}>
          {toast.type === 'error' ? <AlertCircle size={17} /> : <CheckCircle2 size={17} className="text-emerald-400" />}{toast.msg}
        </div>
      )}
    </div>
  )
}
