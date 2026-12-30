import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Printer, Microscope } from 'lucide-react'
import { useStore } from '../store/Store'
import { money, fmtDateTime, bookingTotals, netPrice } from '../utils/helpers'
import { useT } from '../i18n'

export default function InvoiceView() {
  const t = useT()
  const { bookingId } = useParams()
  const { lab, visibleBookings, getCustomer, getTest } = useStore()
  const b = visibleBookings.find((x) => x.id === bookingId && x.labId === lab.id)
  if (!b) return <div className="p-10 text-center text-slate-500">{t('Invoice not available.')} <Link className="text-brand-600" to="/billing">{t('Back')}</Link></div>
  const c = getCustomer(b.customerId)
  const totals = bookingTotals(b)

  return (
    <div className="min-h-full bg-slate-100 py-6">
      <div className="no-print mx-auto mb-4 flex max-w-[210mm] justify-between px-2">
        <button onClick={() => window.history.back()} className="btn-secondary"><ArrowLeft size={15} /> {t('Back')}</button>
        <button onClick={() => window.print()} className="btn-primary"><Printer size={15} /> {t('Print')}</button>
      </div>
      <div className="print-page mx-auto max-w-[210mm] bg-white p-10 shadow-lg">
        <div className="flex items-start justify-between border-b border-slate-200 pb-5">
          <div className="flex items-center gap-3">
            {lab.type === 'main'
              ? <img src="/logo-dark.svg" alt="" className="h-14 shrink-0" />
              : <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-white"><Microscope size={26} /></div>}
            <div><div className="text-lg font-bold">{lab.name}</div><div className="text-xs text-slate-500">{lab.address}, {lab.city} · {lab.phone}</div></div>
          </div>
          <div className="text-end"><div className="text-2xl font-bold text-slate-300">{t('INVOICE')}</div><div className="text-sm">#{b.id.replace('BK', 'INV')}</div><div className="text-xs text-slate-500">{fmtDateTime(b.createdAt)}</div></div>
        </div>
        <div className="mt-5 text-sm"><div className="text-xs uppercase text-slate-400">{t('Bill To')}</div><div className="font-semibold">{c.name}</div><div className="text-slate-500">{t('{age} yrs', { age: c.age })} · {t(c.gender)} · {c.phone}</div><div className="text-slate-500">{c.address}</div></div>
        <table className="mt-6 w-full text-sm">
          <thead><tr className="border-y border-slate-300 text-start"><th className="py-2">#</th><th className="py-2">{t('Test')}</th><th className="py-2 text-end">{t('Price')}</th><th className="py-2 text-end">{t('Discount')}</th><th className="py-2 text-end">{t('Amount')}</th></tr></thead>
          <tbody>{b.items.map((i, n) => (
            <tr key={i.id} className={`border-b border-slate-100 ${i.status === 'rejected' ? 'text-slate-400 line-through' : ''}`}>
              <td className="py-2">{n + 1}</td><td className="py-2">{getTest(i.testId).name}</td><td className="py-2 text-end">{money(i.price)}</td><td className="py-2 text-end">{i.discount}%</td><td className="py-2 text-end">{money(netPrice(i))}</td>
            </tr>
          ))}</tbody>
        </table>
        <div className="ms-auto mt-4 w-64 space-y-1 text-sm">
          <div className="flex justify-between"><span className="text-slate-500">{t('Subtotal')}</span><span>{money(totals.gross)}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">{t('Discount')}</span><span>- {money(totals.discount)}</span></div>
          <div className="flex justify-between border-t border-slate-300 pt-1 font-semibold"><span>{t('Total')}</span><span>{money(totals.net)}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">{t('Paid ({method})', { method: b.payment.method ? t(b.payment.method) : '—' })}</span><span>{money(b.payment.paidAmount)}</span></div>
          <div className="flex justify-between font-semibold text-rose-600"><span>{t('Balance Due')}</span><span>{money(totals.due)}</span></div>
        </div>
        <div className="mt-12 text-center text-xs text-slate-400">{t('Thank you for choosing {lab}. This is a computer generated invoice.', { lab: lab.name })}</div>
      </div>
    </div>
  )
}
