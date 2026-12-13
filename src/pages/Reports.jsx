import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, FileText } from 'lucide-react'
import { useStore } from '../store/Store'
import { PageHeader, Card, SearchInput, Tabs, Badge, Empty } from '../components/ui'
import { SendReportButton } from '../components/shared'
import { fmtDateTime, flagFor } from '../utils/helpers'

export default function Reports() {
  const { isMain, visibleBookings, getCustomer, getTest, getLab } = useStore()
  const [q, setQ] = useState('')
  const [tab, setTab] = useState('all')

  const all = visibleBookings.flatMap((b) => b.items.filter((i) => i.status === 'completed').map((i) => ({ ...i, booking: b, customer: getCustomer(b.customerId), test: getTest(i.testId) })))
  const list = all
    .filter((r) => tab === 'all' || (tab === 'sent' ? r.reportSentAt : !r.reportSentAt))
    .filter((r) => `${r.customer.name} ${r.customer.phone} ${r.test.name} ${r.booking.id}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.result.enteredAt.localeCompare(a.result.enteredAt))

  return (
    <>
      <PageHeader title="Reports" subtitle="Test reports of all customers" />
      <Tabs value={tab} onChange={setTab} tabs={[
        { value: 'all', label: 'All Reports', count: all.length },
        { value: 'unsent', label: 'Not Sent', count: all.filter((r) => !r.reportSentAt).length },
        { value: 'sent', label: 'Sent on WhatsApp', count: all.filter((r) => r.reportSentAt).length },
      ]} />
      <Card bodyClass="">
        <div className="border-b border-slate-100 p-4"><SearchInput value={q} onChange={setQ} placeholder="Search customer, mobile, test or booking" className="max-w-md" /></div>
        {list.length === 0 ? <Empty icon={FileText} title="No reports found" /> : (
          <table className="table">
            <thead><tr><th>Customer</th><th>Test</th><th>Booking</th><th>Performed By</th><th>Reported On</th><th>Flags</th><th>WhatsApp</th><th className="text-right">Actions</th></tr></thead>
            <tbody>{list.map((r) => {
              const abn = r.test.parameters.filter((p) => flagFor(p, r.result.values[p.name], r.customer.gender)).length
              return (
                <tr key={r.id}>
                  <td><Link to={`/customers/${r.customer.id}`} className="font-medium hover:text-brand-600">{r.customer.name}</Link><div className="text-xs text-slate-400">{r.customer.phone}</div></td>
                  <td>{r.test.name}</td>
                  <td><Link className="text-brand-600 hover:underline" to={`/bookings/${r.booking.id}`}>{r.booking.id}</Link>{isMain && r.booking.referred && <div className="text-[11px] text-violet-600">{getLab(r.booking.labId).name}</div>}</td>
                  <td className="text-slate-500">{getLab(r.performingLabId).name}</td>
                  <td className="whitespace-nowrap text-slate-500">{fmtDateTime(r.result.enteredAt)}</td>
                  <td>{abn ? <Badge color="rose">{abn} abnormal</Badge> : <Badge color="emerald">Normal</Badge>}</td>
                  <td>{r.reportSentAt ? <span className="text-xs text-emerald-600">Sent {fmtDateTime(r.reportSentAt)}</span> : <span className="text-xs text-slate-400">{r.booking.referred ? 'Partner lab sends' : 'Not sent'}</span>}</td>
                  <td><div className="flex justify-end gap-1.5"><Link className="btn-secondary btn-sm" to={`/report/${r.booking.id}/${r.id}`}><Eye size={13} /> View</Link>{!r.booking.referred && <SendReportButton small booking={r.booking} item={r} customer={r.customer} />}</div></td>
                </tr>
              )
            })}</tbody>
          </table>
        )}
      </Card>
    </>
  )
}
