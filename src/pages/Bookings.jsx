import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, ClipboardList } from 'lucide-react'
import { useStore } from '../store/Store'
import { PageHeader, Card, SearchInput, Tabs, StatusBadge, Badge, Empty } from '../components/ui'
import { PAY_STATUS, money, fmtDateTime, bookingTotals } from '../utils/helpers'
import { useT } from '../i18n'

const progress = (b) => {
  const active = b.items.filter((i) => i.status !== 'rejected')
  const done = active.filter((i) => i.status === 'completed').length
  if (!active.length) return { label: 'Rejected', color: 'rose' }
  if (done === active.length) return { label: 'Completed', color: 'emerald' }
  if (done > 0) return { label: 'Partial', key: '{done}/{total} Ready', vars: { done, total: active.length }, color: 'blue' }
  return { label: 'In Progress', color: 'amber' }
}

export default function Bookings() {
  const { isMain, visibleBookings, getCustomer, getTest, getLab } = useStore()
  const navigate = useNavigate()
  const t = useT()
  const [q, setQ] = useState('')
  const [tab, setTab] = useState('all')

  const list = visibleBookings
    .filter((b) => {
      const p = progress(b).label
      if (tab === 'progress') return p !== 'Completed' && p !== 'Rejected'
      if (tab === 'completed') return p === 'Completed'
      if (tab === 'referred') return b.referred
      return true
    })
    .filter((b) => `${b.id} ${getCustomer(b.customerId).name} ${getCustomer(b.customerId).phone}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  return (
    <>
      <PageHeader title={t('Test Bookings')} subtitle={t('All test orders placed for customers')}
        actions={<Link to="/bookings/new" className="btn-primary"><Plus size={16} /> {t('New Booking')}</Link>} />
      <Tabs value={tab} onChange={setTab} tabs={[
        { value: 'all', label: t('All') }, { value: 'progress', label: t('In Progress') }, { value: 'completed', label: t('Completed') },
        ...(isMain ? [{ value: 'referred', label: t('From Partner Labs') }] : []),
      ]} />
      <Card bodyClass="">
        <div className="border-b border-slate-100 p-4"><SearchInput value={q} onChange={setQ} placeholder={t('Search booking ID, customer, mobile')} className="max-w-sm" /></div>
        {list.length === 0 ? <Empty icon={ClipboardList} title={t('No bookings found')} /> : (
          <table className="table">
            <thead><tr><th>{t('Booking')}</th><th>{t('Customer')}</th><th>{t('Tests')}</th><th>{t('Collection')}</th><th>{t('Amount')}</th><th>{t('Payment')}</th><th>{t('Progress')}</th><th>{t('Date')}</th></tr></thead>
            <tbody>
              {list.map((b) => {
                const c = getCustomer(b.customerId); const p = progress(b)
                return (
                  <tr key={b.id} className="cursor-pointer" onClick={() => navigate(`/bookings/${b.id}`)}>
                    <td><span className="font-medium text-brand-600">{b.id}</span>{b.referred && <div className="text-[11px] text-violet-600">{getLab(b.labId).name}</div>}</td>
                    <td><div className="font-medium">{c.name}</div><div className="text-xs text-slate-400">{c.phone}</div></td>
                    <td className="max-w-60"><div className="truncate text-slate-600">{b.items.map((i) => getTest(i.testId).name).join(', ')}</div><div className="text-xs text-slate-400">{t('{count} test(s)', { count: b.items.length })}{b.requestId && !b.referred && ` · ${t('incl. main lab')}`}</div></td>
                    <td><Badge color={b.collectionType === 'home' ? 'sky' : 'slate'}>{b.collectionType === 'home' ? t('Home') : t('At Lab')}</Badge></td>
                    <td className="font-medium">{b.referred ? '—' : money(bookingTotals(b).net)}</td>
                    <td>{b.referred ? '—' : <StatusBadge map={PAY_STATUS} status={b.payment.status} />}</td>
                    <td><Badge color={p.color}>{p.key ? t(p.key, p.vars) : t(p.label)}</Badge></td>
                    <td className="whitespace-nowrap text-slate-500">{fmtDateTime(b.createdAt)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </Card>
    </>
  )
}
