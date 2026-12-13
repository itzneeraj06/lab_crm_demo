import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Users, FlaskConical, FileText, Building2, Inbox, UserCog, Receipt, Settings, LogOut, ClipboardList, Microscope, RotateCcw, CheckCircle2, AlertCircle, Send } from 'lucide-react'
import { useStore } from '../store/Store'
import { Avatar } from './ui'

export default function Layout() {
  const { user, lab, isMain, logout, toast, visibleRequests, resetData } = useStore()
  const navigate = useNavigate()
  const pending = visibleRequests.filter((r) => r.status === 'pending').length

  const nav = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/customers', label: 'Customers', icon: Users },
    { to: '/bookings', label: 'Test Bookings', icon: ClipboardList },
    { to: '/reports', label: 'Reports', icon: FileText },
    { to: '/tests', label: isMain ? 'Test Catalog' : 'My Tests', icon: FlaskConical },
    isMain
      ? { to: '/requests', label: 'Lab Requests', icon: Inbox, badge: pending }
      : { to: '/requests', label: 'Main Lab Requests', icon: Send },
    ...(isMain ? [
      { to: '/labs', label: 'Partner Labs', icon: Building2 },
      { to: '/staff', label: 'Staff & Collection', icon: UserCog },
    ] : []),
    { to: '/billing', label: 'Billing', icon: Receipt },
    { to: '/settings', label: 'Settings', icon: Settings },
  ]

  return (
    <div className="flex h-full">
      <aside className="no-print flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
        <div className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white"><Microscope size={20} /></div>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-slate-900">{lab.name}</div>
            <div className={`text-[11px] font-medium ${isMain ? 'text-brand-600' : 'text-violet-600'}`}>{isMain ? 'MAIN LAB · SUPER ADMIN' : 'PARTNER LAB'}</div>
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
        <div className="border-t border-slate-100 p-3">
          <div className="flex items-center gap-2.5 rounded-lg px-2 py-2">
            <Avatar name={user.name} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium text-slate-800">{user.name}</div>
              <div className="truncate text-xs text-slate-500">{user.role}</div>
            </div>
            <button title="Logout" onClick={() => { logout(); navigate('/login') }} className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-rose-600"><LogOut size={17} /></button>
          </div>
          <button onClick={resetData} className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-xs text-slate-400 hover:bg-slate-50 hover:text-slate-600"><RotateCcw size={13} /> Reset demo data</button>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-7xl p-6 lg:p-8"><Outlet /></div>
      </main>
      {toast && (
        <div key={toast.id} className={`no-print fixed bottom-5 right-5 z-[60] flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium text-white shadow-lg ${toast.type === 'error' ? 'bg-rose-600' : 'bg-slate-900'}`}>
          {toast.type === 'error' ? <AlertCircle size={17} /> : <CheckCircle2 size={17} className="text-emerald-400" />}{toast.msg}
        </div>
      )}
    </div>
  )
}
