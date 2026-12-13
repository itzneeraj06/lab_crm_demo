import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Receipt, Home, Building, Send, Wallet } from 'lucide-react'
import { useStore } from '../store/Store'
import { PageHeader, Card, InfoRow, StatusBadge, Badge, Empty, Modal, Field } from '../components/ui'
import { ItemsTable } from '../components/shared'
import { PAY_STATUS, REQ_STATUS, money, fmtDate, fmtDateTime, bookingTotals } from '../utils/helpers'

export default function BookingDetail() {
  const { id } = useParams()
  const { isMain, db, visibleBookings, getCustomer, getLab, getRequest, getStaff, updatePayment, assignBookingStaff, notify } = useStore()
  const [payOpen, setPayOpen] = useState(false)
  const b = visibleBookings.find((x) => x.id === id)
  if (!b) return <Empty title="Booking not found" action={<Link className="btn-secondary" to="/bookings">Back</Link>} />
  const c = getCustomer(b.customerId)
  const req = b.requestId ? getRequest(b.requestId) : null
  const totals = bookingTotals(b)

  return (
    <>
      <PageHeader title={`Booking ${b.id}`} subtitle={`Created ${fmtDateTime(b.createdAt)}${b.referred ? ` · Referred by ${getLab(b.labId).name}` : ''}`}
        back={<Link to="/bookings" className="mb-2 inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700"><ArrowLeft size={13} /> Bookings</Link>}
        actions={!b.referred && <>
          <button className="btn-secondary" onClick={() => setPayOpen(true)}><Wallet size={15} /> Update Payment</button>
          <Link className="btn-secondary" to={`/invoice/${b.id}`}><Receipt size={15} /> Invoice</Link>
        </>} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card title="Customer">
          <Link to={`/customers/${c.id}`} className="font-semibold text-brand-600 hover:underline">{c.name}</Link>
          <div className="mt-1 text-sm text-slate-500">{c.age} yrs · {c.gender} · {c.phone}</div>
          <div className="mt-3 border-t border-slate-100 pt-2">
            <InfoRow label="Collection" value={<span className="inline-flex items-center gap-1">{b.collectionType === 'home' ? <><Home size={13} /> Home</> : <><Building size={13} /> At Lab</>}</span>} />
            {b.collectionType === 'home' && <InfoRow label="Address" value={b.collectionAddress} />}
            {isMain && !b.referred && b.collectionType === 'home' && (
              <div className="mt-2"><label className="label">Assigned Staff</label>
                <select className="input" value={b.staffId || ''} onChange={(e) => { assignBookingStaff(b.id, e.target.value); notify('Staff assigned') }}>
                  <option value="">Not assigned</option>{db.staff.filter((s) => s.status === 'active').map((s) => <option key={s.id} value={s.id}>{s.name} · {s.area}</option>)}
                </select></div>
            )}
            {b.notes && <InfoRow label="Notes" value={b.notes} />}
          </div>
        </Card>

        {!b.referred ? (
          <Card title="Payment" actions={<StatusBadge map={PAY_STATUS} status={b.payment.status} />}>
            <InfoRow label="Gross Amount" value={money(totals.gross)} />
            <InfoRow label="Discount" value={<span className="text-emerald-600">- {money(totals.discount)}</span>} />
            <InfoRow label="Net Amount" value={money(totals.net)} />
            <InfoRow label="Paid" value={money(b.payment.paidAmount)} />
            <InfoRow label="Balance Due" value={<span className={totals.due ? 'text-rose-600' : ''}>{money(totals.due)}</span>} />
            <InfoRow label="Method" value={b.payment.method} />
          </Card>
        ) : <Card title="Referring Lab"><InfoRow label="Lab" value={getLab(b.labId).name} /><InfoRow label="City" value={getLab(b.labId).city} /><InfoRow label="Phone" value={getLab(b.labId).phone} /></Card>}

        <Card title="Main Lab Request" actions={req && <StatusBadge map={REQ_STATUS} status={req.status} />}>
          {req ? <>
            <InfoRow label="Request ID" value={<Link className="text-brand-600 hover:underline" to={`/requests/${req.id}`}>{req.id}</Link>} />
            <InfoRow label="Tests" value={req.itemIds.length} />
            <InfoRow label="Preferred" value={`${fmtDate(req.preferredDate)}, ${req.preferredSlot}`} />
            <InfoRow label="Staff" value={req.staffId ? getStaff(req.staffId).name : 'Not assigned'} />
            {req.status === 'rejected' && <div className="mt-2 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">Reason: {req.rejectReason}</div>}
          </> : <div className="flex items-center gap-2 text-sm text-slate-500"><Send size={15} className="text-slate-300" /> All tests are performed in-house.</div>}
        </Card>
      </div>

      <Card title="Tests" className="mt-6" bodyClass="" actions={<Badge>{b.items.length} test(s)</Badge>}>
        <ItemsTable booking={b} customer={c} />
      </Card>

      {payOpen && <PaymentModal booking={b} net={totals.net} onClose={() => setPayOpen(false)} onSave={(p) => { updatePayment(b.id, p); notify('Payment updated'); setPayOpen(false) }} />}
    </>
  )
}

function PaymentModal({ booking, net, onClose, onSave }) {
  const [status, setStatus] = useState(booking.payment.status)
  const [method, setMethod] = useState(booking.payment.method || 'Cash')
  const [amount, setAmount] = useState(booking.payment.paidAmount || 0)
  const save = () => onSave({ status, method: status === 'pending' ? '' : method, paidAmount: status === 'paid' ? Math.round(net) : status === 'pending' ? 0 : Number(amount) || 0 })
  return (
    <Modal open onClose={onClose} title="Update Payment" size="sm" footer={<><button className="btn-secondary" onClick={onClose}>Cancel</button><button className="btn-primary" onClick={save}>Save</button></>}>
      <div className="space-y-3">
        <div className="rounded-lg bg-slate-50 px-3 py-2 text-sm">Net payable: <b>{money(net)}</b></div>
        <Field label="Status"><select className="input" value={status} onChange={(e) => setStatus(e.target.value)}><option value="paid">Paid</option><option value="partial">Partially Paid</option><option value="pending">Unpaid</option></select></Field>
        {status !== 'pending' && <Field label="Method"><select className="input" value={method} onChange={(e) => setMethod(e.target.value)}><option>Cash</option><option>UPI</option><option>Card</option><option>Net Banking</option></select></Field>}
        {status === 'partial' && <Field label="Amount Received (₹)"><input type="number" className="input" value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>}
      </div>
    </Modal>
  )
}
