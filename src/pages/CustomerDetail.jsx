import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, Plus, Phone, Mail, MapPin, ClipboardList, FileText, Eye } from 'lucide-react'
import { useStore } from '../store/Store'
import { PageHeader, Card, InfoRow, StatusBadge, Badge, Empty, Avatar, Tabs } from '../components/ui'
import { CustomerModal, ItemsTable, SendReportButton } from '../components/shared'
import { PAY_STATUS, money, fmtDate, fmtDateTime, bookingTotals, flagFor } from '../utils/helpers'
import { useT } from '../i18n'

export default function CustomerDetail() {
  const { id } = useParams()
  const t = useT()
  const { lab, visibleCustomers, visibleBookings, getLab, getTest } = useStore()
  const [edit, setEdit] = useState(false)
  const [tab, setTab] = useState('tests')
  const c = visibleCustomers.find((x) => x.id === id)
  if (!c) return <Empty title={t('Customer not found')} action={<Link className="btn-secondary" to="/customers">{t('Back')}</Link>} />

  const own = c.labId === lab.id
  const bookings = visibleBookings.filter((b) => b.customerId === id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const reports = bookings.flatMap((b) => b.items.filter((i) => i.status === 'completed').map((i) => ({ ...i, booking: b })))
  const totalSpent = bookings.filter((b) => !b.referred).reduce((s, b) => s + bookingTotals(b).net, 0)

  return (
    <>
      <PageHeader title={c.name} subtitle={t('Customer ID: {id}', { id: c.id.toUpperCase() })}
        back={<Link to="/customers" className="mb-2 inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700"><ArrowLeft size={13} /> {t('Customers')}</Link>}
        actions={own && <>
          <button className="btn-secondary" onClick={() => setEdit(true)}><Pencil size={15} /> {t('Edit')}</button>
          <Link className="btn-primary" to={`/bookings/new?customer=${c.id}`}><Plus size={16} /> {t('Book Test')}</Link>
        </>} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6">
          <Card>
            <div className="mb-4 flex items-center gap-3"><Avatar name={c.name} className="h-12 w-12 text-sm" /><div><div className="font-semibold">{c.name}</div><div className="text-sm text-slate-500">{t('{age} yrs', { age: c.age })} · {t(c.gender)}</div></div></div>
            <div className="space-y-2 text-sm text-slate-600">
              <div className="flex items-center gap-2"><Phone size={14} className="text-slate-400" />{c.phone}</div>
              {c.email && <div className="flex items-center gap-2"><Mail size={14} className="text-slate-400" />{c.email}</div>}
              {c.address && <div className="flex items-start gap-2"><MapPin size={14} className="mt-0.5 text-slate-400" />{c.address}</div>}
            </div>
            <div className="mt-4 border-t border-slate-100 pt-3">
              <InfoRow label={t('Registered')} value={fmtDate(c.createdAt)} />
              <InfoRow label={t('Registered at')} value={getLab(c.labId).name} />
              <InfoRow label={t('Bookings')} value={bookings.length} />
              <InfoRow label={t('Reports ready')} value={reports.length} />
              {own && <InfoRow label={t('Total billed')} value={money(totalSpent)} />}
            </div>
            {!own && <div className="mt-3 rounded-lg bg-violet-50 px-3 py-2 text-xs text-violet-700">{t('Referred customer: only tests requested from your lab are shown.')}</div>}
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Tabs value={tab} onChange={setTab} tabs={[{ value: 'tests', label: t('Tests & Bookings'), count: bookings.length }, { value: 'reports', label: t('Reports'), count: reports.length }]} />
          {tab === 'tests' && (bookings.length === 0
            ? <Card><Empty icon={ClipboardList} title={t('No tests booked yet')} action={own && <Link className="btn-primary" to={`/bookings/new?customer=${c.id}`}><Plus size={16} /> {t('Book Test')}</Link>} /></Card>
            : <div className="space-y-4">{bookings.map((b) => (
              <Card key={b.id} bodyClass="" title={<span className="flex items-center gap-2"><Link to={`/bookings/${b.id}`} className="text-brand-600 hover:underline">{b.id}</Link><span className="font-normal text-slate-400">· {fmtDateTime(b.createdAt)}</span></span>}
                actions={<>
                  <Badge color={b.collectionType === 'home' ? 'sky' : 'slate'}>{b.collectionType === 'home' ? t('Home Collection') : t('At Lab')}</Badge>
                  {!b.referred && <StatusBadge map={PAY_STATUS} status={b.payment.status} />}
                </>}>
                <ItemsTable booking={b} customer={c} />
              </Card>
            ))}</div>)}

          {tab === 'reports' && (
            <Card bodyClass="">
              {reports.length === 0 ? <Empty icon={FileText} title={t('No reports yet')} /> : (
                <table className="table">
                  <thead><tr><th>{t('Test')}</th><th>{t('Booking')}</th><th>{t('Performed By')}</th><th>{t('Reported')}</th><th>{t('Flags')}</th><th className="text-end">{t('Actions')}</th></tr></thead>
                  <tbody>{reports.map((r) => {
                    const test = getTest(r.testId)
                    const abn = test.parameters.filter((p) => flagFor(p, r.result.values[p.name], c.gender)).length
                    return (
                      <tr key={r.id}>
                        <td className="font-medium">{test.name}</td>
                        <td><Link className="text-brand-600 hover:underline" to={`/bookings/${r.booking.id}`}>{r.booking.id}</Link></td>
                        <td className="text-slate-500">{getLab(r.performingLabId).name}</td>
                        <td className="text-slate-500">{fmtDate(r.result.enteredAt)}</td>
                        <td>{abn ? <Badge color="rose">{t('{count} abnormal', { count: abn })}</Badge> : <Badge color="emerald">{t('Normal')}</Badge>}</td>
                        <td><div className="flex justify-end gap-1.5"><Link className="btn-secondary btn-sm" to={`/report/${r.booking.id}/${r.id}`}><Eye size={13} /> {t('View')}</Link>{!r.booking.referred && <SendReportButton small booking={r.booking} item={r} customer={c} />}</div></td>
                      </tr>
                    )
                  })}</tbody>
                </table>
              )}
            </Card>
          )}
        </div>
      </div>
      {edit && <CustomerModal open customer={c} onClose={() => setEdit(false)} />}
    </>
  )
}
