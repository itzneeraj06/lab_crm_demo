import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, FileText, Eye } from 'lucide-react'
import { useStore } from '../store/Store'
import { PageHeader, Card, InfoRow, StatusBadge, Badge, Empty, SourceBadge } from '../components/ui'
import { TestModal, SendReportButton } from '../components/shared'
import { ITEM_STATUS, money, fmtDate, refRange, flagFor } from '../utils/helpers'

export default function TestDetail() {
  const { id } = useParams()
  const { lab, db, visibleBookings, getTest, getLab, getCustomer } = useStore()
  const [edit, setEdit] = useState(false)
  const t = getTest(id)
  const importedIds = db.imports.filter((i) => i.labId === lab.id).map((i) => i.testId)
  if (!t || (t.labId !== lab.id && !importedIds.includes(t.id))) return <Empty title="Test not found" action={<Link className="btn-secondary" to="/tests">Back</Link>} />
  const owned = t.labId === lab.id
  const rows = visibleBookings.flatMap((b) => b.items.filter((i) => i.testId === id).map((i) => ({ ...i, booking: b, customer: getCustomer(b.customerId) })))
    .sort((a, b) => b.booking.createdAt.localeCompare(a.booking.createdAt))
  const completed = rows.filter((r) => r.status === 'completed')

  return (
    <>
      <PageHeader title={t.name} subtitle={`${t.code} · ${t.category}`}
        back={<Link to="/tests" className="mb-2 inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700"><ArrowLeft size={13} /> Tests</Link>}
        actions={owned ? <button className="btn-secondary" onClick={() => setEdit(true)}><Pencil size={15} /> Edit Test</button> : <SourceBadge source="main-lab" />} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card title="Test Information">
          <InfoRow label="Performed by" value={getLab(t.labId).name} />
          <InfoRow label="Sample type" value={t.sampleType} />
          <InfoRow label="Container" value={t.container} />
          <InfoRow label="Method" value={t.method} />
          <InfoRow label="Fasting" value={t.fasting ? 'Required' : 'Not required'} />
          <InfoRow label="Turnaround time" value={t.tat} />
          <InfoRow label="Price" value={money(t.price)} />
          <InfoRow label="Default discount" value={`${t.discount || 0}%`} />
          <InfoRow label="Final price" value={money(t.price * (1 - (t.discount || 0) / 100))} />
          <InfoRow label="Status" value={<Badge color={t.active ? 'emerald' : 'slate'}>{t.active ? 'Active' : 'Inactive'}</Badge>} />
          {t.description && <p className="mt-2 text-sm text-slate-500">{t.description}</p>}
        </Card>
        <Card title={`Parameters (${t.parameters.length})`} className="lg:col-span-2" bodyClass="">
          <table className="table">
            <thead><tr><th>Parameter</th><th>Unit</th><th>Reference (Male / Default)</th><th>Reference (Female)</th></tr></thead>
            <tbody>{t.parameters.map((p) => (
              <tr key={p.name}><td className="font-medium">{p.name}</td><td className="text-slate-500">{p.unit || '—'}</td><td>{refRange(p, 'Male')}</td><td>{refRange(p, 'Female')}</td></tr>
            ))}</tbody>
          </table>
        </Card>
      </div>

      <Card title="Bookings & Results for this Test" className="mt-6" bodyClass="" actions={<Badge>{completed.length} reports · {rows.length} total</Badge>}>
        {rows.length === 0 ? <Empty icon={FileText} title="This test has not been booked yet" /> : (
          <table className="table">
            <thead><tr><th>Booking</th><th>Customer</th><th>Date</th><th>Status</th><th>Result Summary</th><th className="text-right">Actions</th></tr></thead>
            <tbody>{rows.map((r) => {
              const abn = r.result ? t.parameters.filter((p) => flagFor(p, r.result.values[p.name], r.customer.gender)) : []
              return (
                <tr key={r.id}>
                  <td><Link className="font-medium text-brand-600 hover:underline" to={`/bookings/${r.booking.id}`}>{r.booking.id}</Link></td>
                  <td><Link className="hover:text-brand-600" to={`/customers/${r.customer.id}`}>{r.customer.name}</Link><div className="text-xs text-slate-400">{r.customer.age} / {r.customer.gender[0]}</div></td>
                  <td className="text-slate-500">{fmtDate(r.booking.createdAt)}</td>
                  <td><StatusBadge map={ITEM_STATUS} status={r.status} /></td>
                  <td className="max-w-72 text-xs">{r.result ? (abn.length ? <span className="text-rose-600">{abn.map((p) => `${p.name}: ${r.result.values[p.name]} (${flagFor(p, r.result.values[p.name], r.customer.gender)})`).join(', ')}</span> : <span className="text-emerald-600">All parameters within range</span>) : <span className="text-slate-400">—</span>}</td>
                  <td><div className="flex justify-end gap-1.5">{r.status === 'completed' && <><Link className="btn-secondary btn-sm" to={`/report/${r.booking.id}/${r.id}`}><Eye size={13} /> Report</Link>{!r.booking.referred && <SendReportButton small booking={r.booking} item={r} customer={r.customer} />}</>}</div></td>
                </tr>
              )
            })}</tbody>
          </table>
        )}
      </Card>
      {edit && <TestModal open test={t} onClose={() => setEdit(false)} />}
    </>
  )
}
