import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, Pencil, TestTube, Plus, Trash2, CheckCheck } from 'lucide-react'
import { useStore } from '../store/Store'
import { Modal, Field, StatusBadge, SourceBadge, Badge } from './ui'
import { CATEGORIES, SAMPLE_TYPES, CONTAINERS } from '../data/tests'
import { ITEM_STATUS, flagFor, refRange, money, netPrice, whatsappLink, fmtDateTime } from '../utils/helpers'

/* WhatsApp icon (lucide has no brand icons) */
export const WaIcon = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.79-1.31l-.34-.2-3.56.93.95-3.47-.22-.36a9.4 9.4 0 0 1-1.44-5.01c0-5.2 4.23-9.43 9.44-9.43 2.52 0 4.89.98 6.67 2.77a9.37 9.37 0 0 1 2.76 6.67c0 5.2-4.23 9.43-9.44 9.43m8.03-17.46A11.28 11.28 0 0 0 12.05.72C5.8.72.7 5.8.7 12.07c0 2 .52 3.95 1.52 5.67L.6 23.62l6.02-1.58a11.33 11.33 0 0 0 5.42 1.38h.01c6.26 0 11.35-5.09 11.35-11.35 0-3.03-1.18-5.88-3.32-8.03" /></svg>
)

export function SendReportButton({ booking, item, customer, small }) {
  const { markReportSent, getTest, getLab, notify } = useStore()
  const test = getTest(item.testId)
  const lab = getLab(booking.labId)
  const send = () => {
    const link = `${window.location.origin}/report/${booking.id}/${item.id}`
    const text = `Hello ${customer.name},\n\nYour test report for *${test.name}* (Booking ${booking.id}) from ${lab.name} is ready.\n\nView / download your report: ${link}\n\nThank you for choosing ${lab.name}.`
    window.open(whatsappLink(customer.phone, text), '_blank')
    markReportSent(booking.id, item.id)
    notify(`Report sent to ${customer.phone} on WhatsApp`)
  }
  return (
    <button onClick={send} className={`btn-whatsapp ${small ? 'btn-sm' : ''}`} title={item.reportSentAt ? `Last sent ${fmtDateTime(item.reportSentAt)}` : 'Send report on WhatsApp'}>
      <WaIcon size={small ? 13 : 15} /> {item.reportSentAt ? 'Resend' : 'Send Report'}
    </button>
  )
}

/* ---------------- Result entry ---------------- */
export function ResultModal({ open, onClose, booking, item, customer }) {
  const { getTest, saveResult, notify } = useStore()
  const test = getTest(item?.testId)
  const [values, setValues] = useState(() => item?.result?.values || {})
  const [remarks, setRemarks] = useState(item?.result?.remarks || '')
  if (!open || !test) return null
  const save = () => {
    const missing = test.parameters.filter((p) => !String(values[p.name] ?? '').trim())
    if (missing.length) return notify(`Please enter: ${missing.map((m) => m.name).join(', ')}`, 'error')
    saveResult(booking.id, item.id, values, remarks)
    notify('Result saved & report generated')
    onClose()
  }
  return (
    <Modal open={open} onClose={onClose} size="lg" title={`Enter Result · ${test.name}`}
      footer={<><button className="btn-secondary" onClick={onClose}>Cancel</button><button className="btn-primary" onClick={save}><CheckCheck size={16} /> Save & Generate Report</button></>}>
      <div className="mb-4 flex flex-wrap gap-x-6 gap-y-1 rounded-lg bg-slate-50 px-4 py-3 text-sm">
        <span><span className="text-slate-500">Patient:</span> <b>{customer.name}</b></span>
        <span><span className="text-slate-500">Age/Sex:</span> {customer.age} / {customer.gender}</span>
        <span><span className="text-slate-500">Sample:</span> {test.sampleType}</span>
        <span><span className="text-slate-500">Booking:</span> {booking.id}</span>
      </div>
      <table className="table">
        <thead><tr><th>Parameter</th><th className="w-44">Result</th><th>Unit</th><th>Reference Range</th><th>Flag</th></tr></thead>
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
                <td>{flag && <Badge color="rose">{flag}</Badge>}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <Field label="Remarks / Interpretation (optional)" className="mt-4">
        <textarea className="input" rows={2} value={remarks} onChange={(e) => setRemarks(e.target.value)} />
      </Field>
    </Modal>
  )
}

/* ---------------- Booking items table with role-aware actions ---------------- */
export function ItemsTable({ booking, customer, showBooking = false }) {
  const { lab, getTest, getLab, setItemStatus, notify } = useStore()
  const [editing, setEditing] = useState(null)
  return (
    <>
      <div className="overflow-x-auto">
        <table className="table">
          <thead><tr>{showBooking && <th>Booking</th>}<th>Test</th><th>Performed By</th><th>Price</th><th>Disc.</th><th>Net</th><th>Status</th><th className="text-right">Actions</th></tr></thead>
          <tbody>
            {booking.items.map((it) => {
              const test = getTest(it.testId)
              const mine = it.performingLabId === lab.id
              return (
                <tr key={it.id}>
                  {showBooking && <td><Link className="font-medium text-brand-600 hover:underline" to={`/bookings/${booking.id}`}>{booking.id}</Link></td>}
                  <td><Link to={`/tests/${test.id}`} className="font-medium text-slate-800 hover:text-brand-600">{test.name}</Link><div className="text-xs text-slate-400">{test.code} · {test.sampleType}</div></td>
                  <td><div className="flex flex-col items-start gap-1"><SourceBadge source={it.source} /><span className="text-xs text-slate-500">{getLab(it.performingLabId).name}</span></div></td>
                  <td>{money(it.price)}</td>
                  <td>{it.discount ? `${it.discount}%` : '—'}</td>
                  <td className="font-medium">{money(netPrice(it))}</td>
                  <td><StatusBadge map={ITEM_STATUS} status={it.status} />{it.reportSentAt && <div className="mt-1 text-[11px] text-emerald-600">Sent on WhatsApp</div>}</td>
                  <td>
                    <div className="flex flex-wrap justify-end gap-1.5">
                      {mine && it.status === 'sample-pending' && <button className="btn-secondary btn-sm" onClick={() => { setItemStatus(booking.id, it.id, 'sample-collected'); notify('Sample marked as collected') }}><TestTube size={13} /> Mark Collected</button>}
                      {mine && it.status === 'sample-collected' && <button className="btn-primary btn-sm" onClick={() => setEditing(it)}><Plus size={13} /> Enter Result</button>}
                      {!mine && ['requested', 'approved', 'sample-collected'].includes(it.status) && <span className="text-xs text-slate-400">Awaiting main lab</span>}
                      {it.status === 'completed' && <>
                        <Link to={`/report/${booking.id}/${it.id}`} className="btn-secondary btn-sm"><Eye size={13} /> Report</Link>
                        {mine && <button className="btn-secondary btn-sm" title="Edit result" onClick={() => setEditing(it)}><Pencil size={13} /></button>}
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
  const [f, setF] = useState(customer || { name: '', gender: 'Male', age: '', phone: '', email: '', address: '' })
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const save = (e) => {
    e.preventDefault()
    if (!/^\d{10}$/.test(f.phone)) return notify('Enter a valid 10 digit mobile number', 'error')
    if (customer) { updateCustomer(customer.id, f); notify('Customer updated'); onSaved?.(customer.id) }
    else { const id = addCustomer({ ...f, age: Number(f.age) }); notify('Customer added'); onSaved?.(id) }
    onClose()
  }
  return (
    <Modal open={open} onClose={onClose} title={customer ? 'Edit Customer' : 'Add Customer'}
      footer={<><button className="btn-secondary" onClick={onClose}>Cancel</button><button className="btn-primary" form="cust-form">Save</button></>}>
      <form id="cust-form" onSubmit={save} className="grid grid-cols-2 gap-4">
        <Field label="Full Name *" className="col-span-2"><input className="input" required value={f.name} onChange={set('name')} /></Field>
        <Field label="Gender *"><select className="input" value={f.gender} onChange={set('gender')}><option>Male</option><option>Female</option><option>Other</option></select></Field>
        <Field label="Age *"><input className="input" type="number" min="0" max="120" required value={f.age} onChange={set('age')} /></Field>
        <Field label="Mobile (WhatsApp) *"><input className="input" required maxLength={10} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value.replace(/\D/g, '') })} /></Field>
        <Field label="Email"><input className="input" type="email" value={f.email} onChange={set('email')} /></Field>
        <Field label="Address" className="col-span-2"><textarea className="input" rows={2} value={f.address} onChange={set('address')} /></Field>
      </form>
    </Modal>
  )
}

/* ---------------- Test form ---------------- */
const emptyParam = () => ({ name: '', unit: '', type: 'numeric', low: '', high: '', normal: '' })
export function TestModal({ open, onClose, test }) {
  const { saveTest, notify } = useStore()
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
    if (!params.length) return notify('Add at least one parameter', 'error')
    const d = Number(f.discount) || 0
    if (d < 0 || d > 100) return notify('Discount must be between 0 and 100', 'error')
    saveTest({ ...f, price: Number(f.price), discount: d, parameters: params })
    notify(test ? 'Test updated' : 'Test added')
    onClose()
  }
  return (
    <Modal open={open} onClose={onClose} size="xl" title={test ? 'Edit Test' : 'Add New Test'}
      footer={<><button className="btn-secondary" onClick={onClose}>Cancel</button><button className="btn-primary" form="test-form">Save Test</button></>}>
      <form id="test-form" onSubmit={save} className="space-y-5">
        <div className="grid grid-cols-4 gap-4">
          <Field label="Test Name *" className="col-span-2"><input className="input" required value={f.name} onChange={set('name')} /></Field>
          <Field label="Test Code *"><input className="input uppercase" required value={f.code} onChange={(e) => setF({ ...f, code: e.target.value.toUpperCase() })} /></Field>
          <Field label="Category"><select className="input" value={f.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Sample Type"><select className="input" value={f.sampleType} onChange={set('sampleType')}>{SAMPLE_TYPES.map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Container / Tube"><select className="input" value={f.container} onChange={set('container')}>{CONTAINERS.map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Turnaround Time (TAT)"><input className="input" value={f.tat} onChange={set('tat')} /></Field>
          <Field label="Method"><input className="input" value={f.method} onChange={set('method')} /></Field>
          <Field label="Price (₹) *"><input className="input" type="number" min="0" required value={f.price} onChange={set('price')} /></Field>
          <Field label="Default Discount (%)"><input className="input" type="number" min="0" max="100" value={f.discount} onChange={set('discount')} /></Field>
          <Field label="Final Price"><div className="input bg-slate-50 font-semibold">{money((Number(f.price) || 0) * (1 - (Number(f.discount) || 0) / 100))}</div></Field>
          <label className="mt-6 flex items-center gap-2 text-sm"><input type="checkbox" checked={f.fasting} onChange={set('fasting')} className="h-4 w-4 accent-brand-600" /> Fasting required</label>
          <Field label="Description / Patient Preparation" className="col-span-4"><input className="input" value={f.description} onChange={set('description')} /></Field>
        </div>
        <div>
          <div className="mb-2 flex items-center justify-between">
            <h4 className="text-sm font-semibold text-slate-800">Parameters</h4>
            <button type="button" className="btn-secondary btn-sm" onClick={() => setF({ ...f, parameters: [...f.parameters, emptyParam()] })}><Plus size={13} /> Add Parameter</button>
          </div>
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="table">
              <thead><tr><th>Name</th><th>Type</th><th>Unit</th><th>Normal Low</th><th>Normal High</th><th>Female Low</th><th>Female High</th><th>Normal Text</th><th></th></tr></thead>
              <tbody>
                {f.parameters.map((p, i) => (
                  <tr key={i}>
                    <td><input className="input min-w-36 py-1.5" value={p.name} onChange={(e) => setP(i, 'name', e.target.value)} /></td>
                    <td><select className="input py-1.5" value={p.type} onChange={(e) => setP(i, 'type', e.target.value)}><option value="numeric">Numeric</option><option value="text">Text</option></select></td>
                    <td><input className="input w-20 py-1.5" value={p.unit} onChange={(e) => setP(i, 'unit', e.target.value)} /></td>
                    {p.type === 'numeric' ? <>
                      <td><input className="input w-20 py-1.5" type="number" step="any" value={p.low ?? ''} onChange={(e) => setP(i, 'low', e.target.value)} /></td>
                      <td><input className="input w-20 py-1.5" type="number" step="any" value={p.high ?? ''} onChange={(e) => setP(i, 'high', e.target.value)} /></td>
                      <td><input className="input w-20 py-1.5" type="number" step="any" placeholder="opt." value={p.lowF ?? ''} onChange={(e) => setP(i, 'lowF', e.target.value)} /></td>
                      <td><input className="input w-20 py-1.5" type="number" step="any" placeholder="opt." value={p.highF ?? ''} onChange={(e) => setP(i, 'highF', e.target.value)} /></td>
                      <td className="text-slate-300">—</td>
                    </> : <>
                      <td colSpan={4} className="text-center text-xs text-slate-400">Not applicable for text results</td>
                      <td><input className="input w-28 py-1.5" placeholder="Negative" value={p.normal ?? ''} onChange={(e) => setP(i, 'normal', e.target.value)} /></td>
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
