import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Check, X, TestTube, UserCog, Phone } from 'lucide-react'
import { useStore } from '../store/Store'
import { PageHeader, Card, InfoRow, StatusBadge, Empty } from '../components/ui'
import { ItemsTable } from '../components/shared'
import { ApproveModal, RejectModal } from './Requests'
import { REQ_STATUS, fmtDate, fmtDateTime } from '../utils/helpers'
import { useT } from '../i18n'

export default function RequestDetail() {
  const t = useT()
  const { id } = useParams()
  const { isMain, visibleRequests, visibleBookings, getCustomer, getLab, getStaff, markCollected, notify } = useStore()
  const [approve, setApprove] = useState(false)
  const [reassign, setReassign] = useState(false)
  const [reject, setReject] = useState(false)
  const r = visibleRequests.find((x) => x.id === id)
  if (!r) return <Empty title={t('Request not found')} action={<Link className="btn-secondary" to="/requests">{t('Back')}</Link>} />
  const c = getCustomer(r.customerId)
  const lab = getLab(r.fromLabId)
  const staff = r.staffId ? getStaff(r.staffId) : null
  const vb = visibleBookings.find((b) => b.id === r.bookingId)
  const booking = { ...vb, items: vb.items.filter((i) => r.itemIds.includes(i.id)) }

  return (
    <>
      <PageHeader title={t('Request {id}', { id: r.id })} subtitle={t('Raised {date} by {lab}', { date: fmtDateTime(r.createdAt), lab: lab.name })}
        back={<Link to="/requests" className="mb-2 inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700"><ArrowLeft size={13} /> {t('Requests')}</Link>}
        actions={<>
          <StatusBadge map={REQ_STATUS} status={r.status} />
          {isMain && r.status === 'pending' && <><button className="btn-secondary text-rose-600" onClick={() => setReject(true)}><X size={15} /> {t('Reject')}</button><button className="btn-success" onClick={() => setApprove(true)}><Check size={15} /> {t('Approve & Assign Staff')}</button></>}
          {isMain && r.status === 'approved' && <><button className="btn-secondary" onClick={() => setReassign(true)}><UserCog size={15} /> {t('Re-assign')}</button><button className="btn-primary" onClick={() => { markCollected(r.id); notify(t('Sample marked as collected')) }}><TestTube size={15} /> {t('Mark Sample Collected')}</button></>}
        </>} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card title={t('Customer')}>
          <div className="font-semibold">{c.name}</div>
          <div className="text-sm text-slate-500">{t('{age} yrs', { age: c.age })} · {t(c.gender)}</div>
          <div className="mt-1 flex items-center gap-1.5 text-sm text-slate-600"><Phone size={13} /> {c.phone}</div>
          <div className="mt-3 border-t border-slate-100 pt-2">
            <InfoRow label={t('Referring Lab')} value={isMain ? <Link className="text-brand-600 hover:underline" to={`/labs/${lab.id}`}>{lab.name}</Link> : lab.name} />
            <InfoRow label={t('Booking')} value={<Link className="text-brand-600 hover:underline" to={`/bookings/${r.bookingId}`}>{r.bookingId}</Link>} />
          </div>
        </Card>
        <Card title={t('Sample Collection')}>
          <InfoRow label={t('Type')} value={r.collectionType === 'home' ? t('Home Collection') : t('At Partner Lab')} />
          <InfoRow label={t('Address')} value={r.address} />
          <InfoRow label={t('Preferred Date')} value={fmtDate(r.preferredDate)} />
          <InfoRow label={t('Preferred Slot')} value={r.preferredSlot} />
          <InfoRow label={t('Assigned Staff')} value={staff ? `${staff.name} (${staff.phone})` : t('Not assigned')} />
          {r.status === 'rejected' && <div className="mt-2 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700"><b>{t('Rejected:')}</b> {r.rejectReason}</div>}
        </Card>
        <Card title={t('Timeline')}>
          <ol className="relative space-y-4 border-s border-slate-200 ps-5">
            {r.history.map((h, i) => (
              <li key={i} className="relative">
                <span className={`absolute -start-[26px] top-1 h-3 w-3 rounded-full ring-4 ring-white ${h.status === 'rejected' ? 'bg-rose-500' : h.status === 'completed' ? 'bg-emerald-500' : 'bg-brand-500'}`} />
                <div className="text-sm font-medium">{REQ_STATUS[h.status] && t(REQ_STATUS[h.status].label)}</div>
                <div className="text-xs text-slate-500">{h.note && t(h.note, h.vars)}</div>
                <div className="text-[11px] text-slate-400">{fmtDateTime(h.at)}</div>
              </li>
            ))}
          </ol>
        </Card>
      </div>

      <Card title={t('Requested Tests')} className="mt-6" bodyClass="">
        {isMain && r.status === 'approved' && <div className="border-b border-slate-100 bg-amber-50 px-5 py-2 text-xs text-amber-800">{t('Mark the sample as collected to start entering results.')}</div>}
        <ItemsTable booking={booking} customer={c} />
      </Card>

      {approve && <ApproveModal request={r} onClose={() => setApprove(false)} />}
      {reassign && <ApproveModal reassign request={r} onClose={() => setReassign(false)} />}
      {reject && <RejectModal request={r} onClose={() => setReject(false)} />}
    </>
  )
}
