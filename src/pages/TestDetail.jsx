import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, FileText, Eye } from 'lucide-react'
import { useStore } from '../store/Store'
import { PageHeader, Card, InfoRow, StatusBadge, Badge, Empty, SourceBadge } from '../components/ui'
import { TestModal, SendReportButton } from '../components/shared'
import { ITEM_STATUS, money, fmtDate, refRange, flagFor } from '../utils/helpers'
import { useT } from '../i18n'

export default function TestDetail() {
  const t = useT()
  const { id } = useParams()
  const { lab, db, visibleBookings, getTest, getLab, getCustomer } = useStore()
  const [edit, setEdit] = useState(false)
  const test = getTest(id)
  const importedIds = db.imports.filter((i) => i.labId === lab.id).map((i) => i.testId)
  if (!test || (test.labId !== lab.id && !importedIds.includes(test.id))) return <Empty title={t('Test not found')} action={<Link className="btn-secondary" to="/tests">{t('Back')}</Link>} />
  const owned = test.labId === lab.id
  const rows = visibleBookings.flatMap((b) => b.items.filter((i) => i.testId === id).map((i) => ({ ...i, booking: b, customer: getCustomer(b.customerId) })))
    .sort((a, b) => b.booking.createdAt.localeCompare(a.booking.createdAt))
  const completed = rows.filter((r) => r.status === 'completed')

  return (
    <>
      <PageHeader title={test.name} subtitle={`${test.code} · ${t(test.category)}`}
        back={<Link to="/tests" className="mb-2 inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700"><ArrowLeft size={13} /> {t('Tests')}</Link>}
        actions={owned ? <button className="btn-secondary" onClick={() => setEdit(true)}><Pencil size={15} /> {t('Edit Test')}</button> : <SourceBadge source="main-lab" />} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card title={t('Test Information')}>
          <InfoRow label={t('Performed by')} value={getLab(test.labId).name} />
          <InfoRow label={t('Sample type')} value={t(test.sampleType)} />
          <InfoRow label={t('Container')} value={t(test.container)} />
          <InfoRow label={t('Method')} value={test.method} />
          <InfoRow label={t('Fasting')} value={test.fasting ? t('Required') : t('Not required')} />
          <InfoRow label={t('Turnaround time')} value={test.tat} />
          <InfoRow label={t('Price')} value={money(test.price)} />
          <InfoRow label={t('Default discount')} value={`${test.discount || 0}%`} />
          <InfoRow label={t('Final price')} value={money(test.price * (1 - (test.discount || 0) / 100))} />
          <InfoRow label={t('Status')} value={<Badge color={test.active ? 'emerald' : 'slate'}>{test.active ? t('Active') : t('Inactive')}</Badge>} />
          {test.description && <p className="mt-2 text-sm text-slate-500">{test.description}</p>}
        </Card>
        <Card title={t('Parameters ({count})', { count: test.parameters.length })} className="lg:col-span-2" bodyClass="">
          <table className="table">
            <thead><tr><th>{t('Parameter')}</th><th>{t('Unit')}</th><th>{t('Reference (Male / Default)')}</th><th>{t('Reference (Female)')}</th></tr></thead>
            <tbody>{test.parameters.map((p) => (
              <tr key={p.name}><td className="font-medium">{p.name}</td><td className="text-slate-500">{p.unit || '—'}</td><td>{refRange(p, 'Male')}</td><td>{refRange(p, 'Female')}</td></tr>
            ))}</tbody>
          </table>
        </Card>
      </div>

      <Card title={t('Bookings & Results for this Test')} className="mt-6" bodyClass="" actions={<Badge>{t('{completed} reports · {total} total', { completed: completed.length, total: rows.length })}</Badge>}>
        {rows.length === 0 ? <Empty icon={FileText} title={t('This test has not been booked yet')} /> : (
          <table className="table">
            <thead><tr><th>{t('Booking')}</th><th>{t('Customer')}</th><th>{t('Date')}</th><th>{t('Status')}</th><th>{t('Result Summary')}</th><th className="text-end">{t('Actions')}</th></tr></thead>
            <tbody>{rows.map((r) => {
              const abn = r.result ? test.parameters.filter((p) => flagFor(p, r.result.values[p.name], r.customer.gender)) : []
              return (
                <tr key={r.id}>
                  <td><Link className="font-medium text-brand-600 hover:underline" to={`/bookings/${r.booking.id}`}>{r.booking.id}</Link></td>
                  <td><Link className="hover:text-brand-600" to={`/customers/${r.customer.id}`}>{r.customer.name}</Link><div className="text-xs text-slate-400">{r.customer.age} · {t(r.customer.gender)}</div></td>
                  <td className="text-slate-500">{fmtDate(r.booking.createdAt)}</td>
                  <td><StatusBadge map={ITEM_STATUS} status={r.status} /></td>
                  <td className="max-w-72 text-xs">{r.result ? (abn.length ? <span className="text-rose-600">{abn.map((p) => `${p.name}: ${r.result.values[p.name]} (${t(flagFor(p, r.result.values[p.name], r.customer.gender))})`).join(', ')}</span> : <span className="text-emerald-600">{t('All parameters within range')}</span>) : <span className="text-slate-400">—</span>}</td>
                  <td><div className="flex justify-end gap-1.5">{r.status === 'completed' && <><Link className="btn-secondary btn-sm" to={`/report/${r.booking.id}/${r.id}`}><Eye size={13} /> {t('Report')}</Link>{!r.booking.referred && <SendReportButton small booking={r.booking} item={r} customer={r.customer} />}</>}</div></td>
                </tr>
              )
            })}</tbody>
          </table>
        )}
      </Card>
      {edit && <TestModal open test={test} onClose={() => setEdit(false)} />}
    </>
  )
}
