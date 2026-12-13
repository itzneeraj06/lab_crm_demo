import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, Pencil, TestTube, Plus, Trash2, CheckCheck } from 'lucide-react'
import { useStore } from '../store/Store'
import { Modal, Field, StatusBadge, SourceBadge, Badge } from './ui'
import { CATEGORIES, SAMPLE_TYPES, CONTAINERS } from '../data/tests'
import { useT } from '../i18n'
import { ITEM_STATUS, flagFor, refRange, money, netPrice, whatsappLink, isValidPhone, fmtDateTime } from '../utils/helpers'

/* WhatsApp icon (lucide has no brand icons) */
export const WaIcon = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.79-1.31l-.34-.2-3.56.93.95-3.47-.22-.36a9.4 9.4 0 0 1-1.44-5.01c0-5.2 4.23-9.43 9.44-9.43 2.52 0 4.89.98 6.67 2.77a9.37 9.37 0 0 1 2.76 6.67c0 5.2-4.23 9.43-9.44 9.43m8.03-17.46A11.28 11.28 0 0 0 12.05.72C5.8.72.7 5.8.7 12.07c0 2 .52 3.95 1.52 5.67L.6 23.62l6.02-1.58a11.33 11.33 0 0 0 5.42 1.38h.01c6.26 0 11.35-5.09 11.35-11.35 0-3.03-1.18-5.88-3.32-8.03" /></svg>
)

export function SendReportButton({ booking, item, customer, small }) {
  const { markReportSent, getTest, getLab, notify } = useStore()
  const t = useT()
  const test = getTest(item.testId)
  const lab = getLab(booking.labId)
  const send = () => {
    const link = `${window.location.origin}/report/${booking.id}/${item.id}`
    const text = [
      t('Hello {name},', { name: customer.name }),
      t('Your test report for *{test}* (Booking {booking}) from {lab} is ready.', { test: test.name, booking: booking.id, lab: lab.name }),
      t('View / download your report: {link}', { link }),
      t('Thank you for choosing {lab}.', { lab: lab.name }),
    ].join('\n\n')
    window.open(whatsappLink(customer.phone, text), '_blank')
    markReportSent(booking.id, item.id)
    notify(t('Report sent to {phone} on WhatsApp', { phone: customer.phone }))
  }
  return (
    <button onClick={send} className={`btn-whatsapp ${small ? 'btn-sm' : ''}`} title={item.reportSentAt ? t('Last sent {date}', { date: fmtDateTime(item.reportSentAt) }) : t('Send report on WhatsApp')}>
      <WaIcon size={small ? 13 : 15} /> {item.reportSentAt ? t('Resend') : t('Send Report')}
    </button>
  )
}

/* ---------------- Result entry ---------------- */
export function ResultModal({ open, onClose, booking, item, customer }) {
  const { getTest, saveResult, notify } = useStore()
  const t = useT()
  const test = getTest(item?.testId)
  const [values, setValues] = useState(() => item?.result?.values || {})
  const [remarks, setRemarks] = useState(item?.result?.remarks || '')
  if (!open || !test) return null
  const save = () => {
    const missing = test.parameters.filter((p) => !String(values[p.name] ?? '').trim())
    if (missing.length) return notify(t('Please enter: {fields}', { fields: missing.map((m) => m.name).join(', ') }), 'error')
    saveResult(booking.id, item.id, values, remarks)
    notify(t('Result saved & report generated'))
    onClose()
  }
  return (
    <Modal open={open} onClose={onClose} size="lg" title={t('Enter Result · {test}', { test: test.name })}
      footer={<><button className="btn-secondary" onClick={onClose}>{t('Cancel')}</button><button className="btn-primary" onClick={save}><CheckCheck size={16} /> {t('Save & Generate Report')}</button></>}>
      <div className="mb-4 flex flex-wrap gap-x-6 gap-y-1 rounded-lg bg-slate-50 px-4 py-3 text-sm">
        <span><span className="text-slate-500">{t('Patient:')}</span> <b>{customer.name}</b></span>
        <span><span className="text-slate-500">{t('Age/Sex:')}</span> {customer.age} / {t(customer.gender)}</span>
        <span><span className="text-slate-500">{t('Sample:')}</span> {t(test.sampleType)}</span>
        <span><span className="text-slate-500">{t('Booking:')}</span> {booking.id}</span>
      </div>
      <table className="table">
        <thead><tr><th>{t('Parameter')}</th><th className="w-44">{t('Result')}</th><th>{t('Unit')}</th><th>{t('Reference Range')}</th><th>{t('Flag')}</th></tr></thead>
        <tbody>
          {test.parameters.map((p) => {
            const flag = flagFor(p, values[p.name], customer.gender)
            return (
              <tr key={p.name}>
                <td className="font-medium">{p.name}</td>
                <td><input className={`input py-1.5 ${flag ? 'border-rose-300 bg-rose-50 text-rose-700' : ''}`} value={values[p.name] ?? ''} placeholder={p.type === 'text' ? p.normal : ''}
                  onChange={(e) => setValues({ ...values, [p.name]: e.target.value })} /></td>
                <td className="text-slate-500">{p.unit}</td>
                <td className="text-slate-500">{refRange(p, customer.gender)}</td>
                <td>{flag && <Badge color="rose">{t(flag)}</Badge>}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <Field label={t('Remarks / Interpretation (optional)')} className="mt-4">
        <textarea className="input" rows={2} value={remarks} onChange={(e) => setRemarks(e.target.value)} />
      </Field>
    </Modal>
  )
}

/* ---------------- Booking items table with role-aware actions ---------------- */
export function ItemsTable({ booking, customer, showBooking = false }) {
  const { lab, getTest, getLab, setItemStatus, notify } = useStore()
  const t = useT()
  const [editing, setEditing] = useState(null)
  return (
    <>
      <div className="overflow-x-auto">
        <table className="table">
          <thead><tr>{showBooking && <th>{t('Booking')}</th>}<th>{t('Test')}</th><th>{t('Performed By')}</th><th>{t('Price')}</th><th>{t('Disc.')}</th><th>{t('Net')}</th><th>{t('Status')}</th><th className="text-end">{t('Actions')}</th></tr></thead>
          <tbody>
            {booking.items.map((it) => {
              const test = getTest(it.testId)
              const mine = it.performingLabId === lab.id
              return (
                <tr key={it.id}>
                  {showBooking && <td><Link className="font-medium text-brand-600 hover:underline" to={`/bookings/${booking.id}`}>{booking.id}</Link></td>}
                  <td><Link to={`/tests/${test.id}`} className="font-medium text-slate-800 hover:text-brand-600">{test.name}</Link><div className="text-xs text-slate-400">{test.code} · {t(test.sampleType)}</div></td>
                  <td><div className="flex flex-col items-start gap-1"><SourceBadge source={it.source} /><span className="text-xs text-slate-500">{getLab(it.performingLabId).name}</span></div></td>
                  <td>{money(it.price)}</td>
                  <td>{it.discount ? `${it.discount}%` : '—'}</td>
                  <td className="font-medium">{money(netPrice(it))}</td>
                  <td><StatusBadge map={ITEM_STATUS} status={it.status} />{it.reportSentAt && <div className="mt-1 text-[11px] text-emerald-600">{t('Sent on WhatsApp')}</div>}</td>
                  <td>
                    <div className="flex flex-wrap justify-end gap-1.5">
                      {mine && it.status === 'sample-pending' && <button className="btn-secondary btn-sm" onClick={() => { setItemStatus(booking.id, it.id, 'sample-collected'); notify(t('Sample marked as collected')) }}><TestTube size={13} /> {t('Mark Collected')}</button>}
                      {mine && it.status === 'sample-collected' && <button className="btn-primary btn-sm" onClick={() => setEditing(it)}><Plus size={13} /> {t('Enter Result')}</button>}
                      {!mine && ['requested', 'approved', 'sample-collected'].includes(it.status) && <span className="text-xs text-slate-400">{t('Awaiting main lab')}</span>}
                      {it.status === 'completed' && <>
                        <Link to={`/report/${booking.id}/${it.id}`} className="btn-secondary btn-sm"><Eye size={13} /> {t('Report')}</Link>
                        {mine && <button className="btn-secondary btn-sm" title={t('Edit result')} onClick={() => setEditing(it)}><Pencil size={13} /></button>}
                        {!booking.referred && <SendReportButton small booking={booking} item={it} customer={customer} />}
                      </>}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {editing && <ResultModal open onClose={() => setEditing(null)} booking={booking} item={editing} customer={customer} />}
    </>
  )
}

/* ---------------- Customer form ---------------- */
export function CustomerModal({ open, onClose, customer, onSaved }) {
  const { addCustomer, updateCustomer, notify } = useStore()
  const t = useT()
  const [f, setF] = useState(customer || { name: '', gender: 'Male', age: '', phone: '', email: '', address: '' })
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const save = (e) => {
    e.preventDefault()
    if (!isValidPhone(f.phone)) return notify(t('Enter a valid mobile number (7–15 digits, optional + country code)'), 'error')
    if (customer) { updateCustomer(customer.id, f); notify(t('Customer updated')); onSaved?.(customer.id) }
    else { const id = addCustomer({ ...f, age: Number(f.age) }); notify(t('Customer added')); onSaved?.(id) }
    onClose()
  }
  return (
    <Modal open={open} onClose={onClose} title={customer ? t('Edit Customer') : t('Add Customer')}
      footer={<><button className="btn-secondary" onClick={onClose}>{t('Cancel')}</button><button className="btn-primary" form="cust-form">{t('Save')}</button></>}>
      <form id="cust-form" onSubmit={save} className="grid grid-cols-2 gap-4">
        <Field label={t('Full Name *')} className="col-span-2"><input className="input" required value={f.name} onChange={set('name')} /></Field>
        <Field label={t('Gender *')}><select className="input" value={f.gender} onChange={set('gender')}><option value="Male">{t('Male')}</option><option value="Female">{t('Female')}</option><option value="Other">{t('Other')}</option></select></Field>
        <Field label={t('Age *')}><input className="input" type="number" min="0" max="120" required value={f.age} onChange={set('age')} /></Field>
        <Field label={t('Mobile (WhatsApp) *')}><input className="input" required dir="ltr" maxLength={16} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value.replace(/[^\d+]/g, '') })} /></Field>
        <Field label={t('Email')}><input className="input" type="email" value={f.email} onChange={set('email')} /></Field>
        <Field label={t('Address')} className="col-span-2"><textarea className="input" rows={2} value={f.address} onChange={set('address')} /></Field>
      </form>
    </Modal>
  )
}

/* ---------------- Test form ---------------- */
const emptyParam = () => ({ name: '', unit: '', type: 'numeric', low: '', high: '', normal: '' })
export function TestModal({ open, onClose, test }) {
  const { saveTest, notify } = useStore()
  const t = useT()
  const [f, setF] = useState(() => test ? structuredClone(test) : {
    code: '', name: '', category: 'Biochemistry', sampleType: 'Serum', container: 'Red / Gold (SST)', fasting: false, tat: '24 hours',
    price: '', discount: 0, method: '', description: '', parameters: [emptyParam()],
  })
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  const setP = (i, k, v) => setF({ ...f, parameters: f.parameters.map((p, j) => j === i ? { ...p, [k]: v } : p) })
  const save = (e) => {
    e.preventDefault()
    const params = f.parameters.filter((p) => p.name.trim()).map((p) => p.type === 'numeric'
      ? { name: p.name, unit: p.unit, type: 'numeric', low: Number(p.low) || 0, high: Number(p.high) || 0, ...(p.lowF !== undefined && p.lowF !== '' ? { lowF: Number(p.lowF), highF: Number(p.highF) } : {}) }
      : { name: p.name, unit: p.unit, type: 'text', normal: p.normal || 'Negative' })
    if (!params.length) return notify(t('Add at least one parameter'), 'error')
    const d = Number(f.discount) || 0
    if (d < 0 || d > 100) return notify(t('Discount must be between 0 and 100'), 'error')
    saveTest({ ...f, price: Number(f.price), discount: d, parameters: params })
    notify(test ? t('Test updated') : t('Test added'))
    onClose()
  }
  return (
    <Modal open={open} onClose={onClose} size="xl" title={test ? t('Edit Test') : t('Add New Test')}
      footer={<><button className="btn-secondary" onClick={onClose}>{t('Cancel')}</button><button className="btn-primary" form="test-form">{t('Save Test')}</button></>}>
      <form id="test-form" onSubmit={save} className="space-y-5">
        <div className="grid grid-cols-4 gap-4">
          <Field label={t('Test Name *')} className="col-span-2"><input className="input" required value={f.name} onChange={set('name')} /></Field>
          <Field label={t('Test Code *')}><input className="input uppercase" required value={f.code} onChange={(e) => setF({ ...f, code: e.target.value.toUpperCase() })} /></Field>
          <Field label={t('Category')}><select className="input" value={f.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c} value={c}>{t(c)}</option>)}</select></Field>
          <Field label={t('Sample Type')}><select className="input" value={f.sampleType} onChange={set('sampleType')}>{SAMPLE_TYPES.map((c) => <option key={c} value={c}>{t(c)}</option>)}</select></Field>
          <Field label={t('Container / Tube')}><select className="input" value={f.container} onChange={set('container')}>{CONTAINERS.map((c) => <option key={c} value={c}>{t(c)}</option>)}</select></Field>
          <Field label={t('Turnaround Time (TAT)')}><input className="input" value={f.tat} onChange={set('tat')} /></Field>
          <Field label={t('Method')}><input className="input" value={f.method} onChange={set('method')} /></Field>
          <Field label={t('Price *')}><input className="input" type="number" min="0" required value={f.price} onChange={set('price')} /></Field>
          <Field label={t('Default Discount (%)')}><input className="input" type="number" min="0" max="100" value={f.discount} onChange={set('discount')} /></Field>
          <Field label={t('Final Price')}><div className="input bg-slate-50 font-semibold">{money((Number(f.price) || 0) * (1 - (Number(f.discount) || 0) / 100))}</div></Field>
          <label className="mt-6 flex items-center gap-2 text-sm"><input type="checkbox" checked={f.fasting} onChange={set('fasting')} className="h-4 w-4 accent-brand-600" /> {t('Fasting required')}</label>
          <Field label={t('Description / Patient Preparation')} className="col-span-4"><input className="input" value={f.description} onChange={set('description')} /></Field>
        </div>
        <div>
          <div className="mb-2 flex items-center justify-between">
            <h4 className="text-sm font-semibold text-slate-800">{t('Parameters')}</h4>
            <button type="button" className="btn-secondary btn-sm" onClick={() => setF({ ...f, parameters: [...f.parameters, emptyParam()] })}><Plus size={13} /> {t('Add Parameter')}</button>
          </div>
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="table">
              <thead><tr><th>{t('Name')}</th><th>{t('Type')}</th><th>{t('Unit')}</th><th>{t('Normal Low')}</th><th>{t('Normal High')}</th><th>{t('Female Low')}</th><th>{t('Female High')}</th><th>{t('Normal Text')}</th><th></th></tr></thead>
              <tbody>
                {f.parameters.map((p, i) => (
                  <tr key={i}>
                    <td><input className="input min-w-36 py-1.5" value={p.name} onChange={(e) => setP(i, 'name', e.target.value)} /></td>
                    <td><select className="input py-1.5" value={p.type} onChange={(e) => setP(i, 'type', e.target.value)}><option value="numeric">{t('Numeric')}</option><option value="text">{t('Text')}</option></select></td>
                    <td><input className="input w-20 py-1.5" value={p.unit} onChange={(e) => setP(i, 'unit', e.target.value)} /></td>
                    {p.type === 'numeric' ? <>
                      <td><input className="input w-20 py-1.5" type="number" step="any" value={p.low ?? ''} onChange={(e) => setP(i, 'low', e.target.value)} /></td>
                      <td><input className="input w-20 py-1.5" type="number" step="any" value={p.high ?? ''} onChange={(e) => setP(i, 'high', e.target.value)} /></td>
                      <td><input className="input w-20 py-1.5" type="number" step="any" placeholder={t('opt.')} value={p.lowF ?? ''} onChange={(e) => setP(i, 'lowF', e.target.value)} /></td>
                      <td><input className="input w-20 py-1.5" type="number" step="any" placeholder={t('opt.')} value={p.highF ?? ''} onChange={(e) => setP(i, 'highF', e.target.value)} /></td>
                      <td className="text-slate-300">—</td>
                    </> : <>
                      <td colSpan={4} className="text-center text-xs text-slate-400">{t('Not applicable for text results')}</td>
                      <td><input className="input w-28 py-1.5" placeholder={t('Negative')} value={p.normal ?? ''} onChange={(e) => setP(i, 'normal', e.target.value)} /></td>
                    </>}
                    <td><button type="button" className="rounded p-1 text-slate-400 hover:text-rose-600" onClick={() => setF({ ...f, parameters: f.parameters.filter((_, j) => j !== i) })}><Trash2 size={15} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </form>
    </Modal>
  )
}
