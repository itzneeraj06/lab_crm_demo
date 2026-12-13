import { Link } from 'react-router-dom'
import { Users, ClipboardList, FileClock, Inbox, IndianRupee, Building2, Plus, ArrowRight } from 'lucide-react'
import { useStore } from '../store/Store'
import { PageHeader, StatCard, Card, StatusBadge, Badge, Empty } from '../components/ui'
import { REQ_STATUS, PAY_STATUS, money, fmtDate, bookingTotals } from '../utils/helpers'

export default function Dashboard() {
  const { user, lab, isMain, db, visibleBookings, visibleCustomers, visibleRequests, getCustomer, getLab, getTest } = useStore()
  const own = visibleBookings.filter((b) => b.labId === lab.id)
  const items = visibleBookings.flatMap((b) => b.items.map((i) => ({ ...i, booking: b })))
  const pendingResults = items.filter((i) => i.performingLabId === lab.id && ['sample-pending', 'sample-collected', 'approved'].includes(i.status)).length
  const revenue = own.reduce((s, b) => s + (b.payment.paidAmount || 0), 0)
  const pendingReq = visibleRequests.filter((r) => r.status === 'pending')
  const recent = [...visibleBookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6)
  const partners = db.labs.filter((l) => l.type === 'partner')

  return (
    <>
      <PageHeader title={`Welcome back, ${user.name.split(' ')[0]}`} subtitle={`${lab.name} · ${new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}`}
        actions={<Link to="/bookings/new" className="btn-primary"><Plus size={16} /> New Test Booking</Link>} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Customers" value={visibleCustomers.length} icon={Users} />
        <StatCard label="Test Bookings" value={visibleBookings.length} icon={ClipboardList} tone="violet" />
        <StatCard label="Pending Results" value={pendingResults} icon={FileClock} tone="amber" hint="Tests performed by your lab" />
        {isMain
          ? <StatCard label="Pending Lab Requests" value={pendingReq.length} icon={Inbox} tone="rose" hint={`${partners.filter((p) => p.status === 'active').length} active partner labs`} />
          : <StatCard label="Revenue Collected" value={money(revenue)} icon={IndianRupee} tone="emerald" />}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card title="Recent Bookings" className="xl:col-span-2" bodyClass="" actions={<Link to="/bookings" className="text-xs font-medium text-brand-600 hover:underline">View all</Link>}>
          <table className="table">
            <thead><tr><th>Booking</th><th>Customer</th><th>Tests</th><th>Amount</th><th>Payment</th><th>Date</th></tr></thead>
            <tbody>
              {recent.map((b) => {
                const c = getCustomer(b.customerId)
                return (
                  <tr key={b.id}>
                    <td><Link to={`/bookings/${b.id}`} className="font-medium text-brand-600 hover:underline">{b.id}</Link>{b.referred && <div className="text-[11px] text-violet-600">{getLab(b.labId).name}</div>}</td>
                    <td>{c.name}</td>
                    <td className="max-w-56 truncate text-slate-500">{b.items.map((i) => getTest(i.testId).code).join(', ')}</td>
                    <td>{b.referred ? '—' : money(bookingTotals(b).net)}</td>
                    <td>{b.referred ? '—' : <StatusBadge map={PAY_STATUS} status={b.payment.status} />}</td>
                    <td className="text-slate-500">{fmtDate(b.createdAt)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </Card>

        <Card title={isMain ? 'Requests Awaiting Approval' : 'My Requests to Main Lab'} bodyClass="divide-y divide-slate-100" actions={<Link to="/requests" className="text-xs font-medium text-brand-600 hover:underline">View all</Link>}>
          {(isMain ? pendingReq : visibleRequests.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6)).map((r) => (
            <Link key={r.id} to={`/requests/${r.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50">
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium text-slate-800">{r.id} · {getCustomer(r.customerId).name}</div>
                <div className="truncate text-xs text-slate-500">{isMain ? getLab(r.fromLabId).name : `${r.itemIds.length} test(s)`} · {r.collectionType === 'home' ? 'Home collection' : 'At lab'} · {fmtDate(r.preferredDate)}</div>
              </div>
              <StatusBadge map={REQ_STATUS} status={r.status} />
            </Link>
          ))}
          {(isMain ? pendingReq : visibleRequests).length === 0 && <Empty icon={Inbox} title="No requests" text={isMain ? 'All partner lab requests are handled.' : 'Requests for main lab tests appear here.'} />}
        </Card>
      </div>

      {isMain && (
        <Card title="Partner Labs Overview" className="mt-6" bodyClass="" actions={<Link to="/labs" className="flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline">Manage <ArrowRight size={12} /></Link>}>
          <table className="table">
            <thead><tr><th>Lab</th><th>City</th><th>Own Tests</th><th>Imported Tests</th><th>Requests</th><th>Status</th></tr></thead>
            <tbody>
              {partners.map((l) => (
                <tr key={l.id}>
                  <td><Link to={`/labs/${l.id}`} className="flex items-center gap-2 font-medium text-slate-800 hover:text-brand-600"><Building2 size={15} className="text-slate-400" />{l.name}</Link></td>
                  <td className="text-slate-500">{l.city}</td>
                  <td>{db.tests.filter((t) => t.labId === l.id).length}</td>
                  <td>{db.imports.filter((i) => i.labId === l.id).length}</td>
                  <td>{db.requests.filter((r) => r.fromLabId === l.id).length}</td>
                  <td><Badge color={l.status === 'active' ? 'emerald' : 'slate'}>{l.status === 'active' ? 'Active' : 'Inactive'}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </>
  )
}
