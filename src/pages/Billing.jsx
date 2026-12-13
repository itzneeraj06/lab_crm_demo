import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Receipt, Banknote, Wallet, BadgePercent } from 'lucide-react'
import { useStore } from '../store/Store'
import { PageHeader, Card, SearchInput, Tabs, StatusBadge, StatCard, Empty } from '../components/ui'
import { PAY_STATUS, money, fmtDate, bookingTotals } from '../utils/helpers'
import { useT } from '../i18n'

export default function Billing() {
  const t = useT()
  const { lab, visibleBookings, getCustomer, updatePayment, notify } = useStore()
  const [q, setQ] = useState('')
  const [tab, setTab] = useState('all')
  const own = visibleBookings.filter((b) => b.labId === lab.id).map((b) => ({ ...b, t: bookingTotals(b), c: getCustomer(b.customerId) }))
  const list = own.filter((b) => tab === 'all' || b.payment.status === tab)
    .filter((b) => `${b.id} ${b.c.name} ${b.c.phone}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  const sum = (fn) => own.reduce((s, b) => s + fn(b), 0)

  return (
    <>
      <PageHeader title={t('Billing')} subtitle={t('Payments and invoices for your bookings')} />
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label={t('Total Billed')} value={money(sum((b) => b.t.net))} icon={Banknote} />
        <StatCard label={t('Collected')} value={money(sum((b) => b.payment.paidAmount))} icon={Wallet} tone="emerald" />
        <StatCard label={t('Outstanding')} value={money(sum((b) => b.t.due))} icon={Receipt} tone="rose" />
        <StatCard label={t('Discount Given')} value={money(sum((b) => b.t.discount))} icon={BadgePercent} tone="amber" />
      </div>
      <Tabs value={tab} onChange={setTab} tabs={[{ value: 'all', label: t('All') }, { value: 'pending', label: t('Unpaid') }, { value: 'partial', label: t('Partially Paid') }, { value: 'paid', label: t('Paid') }]} />
      <Card bodyClass="">
        <div className="border-b border-slate-100 p-4"><SearchInput value={q} onChange={setQ} placeholder={t('Search booking or customer')} className="max-w-sm" /></div>
        {list.length === 0 ? <Empty icon={Receipt} title={t('No records')} /> : (
          <table className="table">
            <thead><tr><th>{t('Invoice / Booking')}</th><th>{t('Customer')}</th><th>{t('Date')}</th><th>{t('Gross')}</th><th>{t('Discount')}</th><th>{t('Net')}</th><th>{t('Paid')}</th><th>{t('Due')}</th><th>{t('Status')}</th><th className="text-end">{t('Actions')}</th></tr></thead>
            <tbody>{list.map((b) => (
              <tr key={b.id}>
                <td><Link className="font-medium text-brand-600 hover:underline" to={`/bookings/${b.id}`}>{b.id}</Link></td>
                <td>{b.c.name}<div className="text-xs text-slate-400">{b.c.phone}</div></td>
                <td className="text-slate-500">{fmtDate(b.createdAt)}</td>
                <td>{money(b.t.gross)}</td>
                <td className="text-emerald-600">{b.t.discount ? `- ${money(b.t.discount)}` : '—'}</td>
                <td className="font-medium">{money(b.t.net)}</td>
                <td>{money(b.payment.paidAmount)}</td>
                <td className={b.t.due ? 'font-medium text-rose-600' : ''}>{money(b.t.due)}</td>
                <td><StatusBadge map={PAY_STATUS} status={b.payment.status} /></td>
                <td><div className="flex justify-end gap-1.5">
                  {b.payment.status !== 'paid' && <button className="btn-success btn-sm" onClick={() => { updatePayment(b.id, { status: 'paid', method: b.payment.method || 'Cash', paidAmount: Math.round(b.t.net) }); notify(t('{id} marked as paid', { id: b.id })) }}>{t('Mark Paid')}</button>}
                  <Link className="btn-secondary btn-sm" to={`/invoice/${b.id}`}><Receipt size={13} /> {t('Invoice')}</Link>
                </div></td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </Card>
    </>
  )
}
