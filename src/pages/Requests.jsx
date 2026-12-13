import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Inbox, Check, X, TestTube, Home, Building } from 'lucide-react'
import { useStore } from '../store/Store'
import { PageHeader, Card, SearchInput, Tabs, StatusBadge, Empty, Modal, Field } from '../components/ui'
import { REQ_STATUS, fmtDate } from '../utils/helpers'
import { useT } from '../i18n'

export function ApproveModal({ request, onClose, reassign }) {
  const t = useT()
  const { db, approveRequest, reassignStaff, notify } = useStore()
  const [staffId, setStaffId] = useState(request.staffId || '')
  const [note, setNote] = useState('')
  const active = db.staff.filter((s) => s.status === 'active')
  const load = (sid) => db.requests.filter((r) => r.staffId === sid && ['approved'].includes(r.status)).length
  const save = () => {
    if (!staffId) return notify(t('Select a staff member'), 'error')
    if (reassign) { reassignStaff(request.id, staffId); notify(t('Staff re-assigned')) }
    else { approveRequest(request.id, staffId, note); notify(t('{id} approved', { id: request.id })) }
    onClose()
  }
  return (
    <Modal open onClose={onClose} title={reassign ? t('Re-assign Collection Staff') : t('Approve {id}', { id: request.id })}
      footer={<><button className="btn-secondary" onClick={onClose}>{t('Cancel')}</button><button className="btn-success" onClick={save}><Check size={15} /> {reassign ? t('Re-assign') : t('Approve & Assign')}</button></>}>
      <div className="mb-3 rounded-lg bg-slate-50 px-3 py-2 text-sm">
        <div><span className="text-slate-500">{t('Collection:')}</span> {request.collectionType === 'home' ? t('Home') : t('At partner lab')} · {fmtDate(request.preferredDate)}, {request.preferredSlot}</div>
        <div><span className="text-slate-500">{t('Address:')}</span> {request.address}</div>
      </div>
      <label className="label">{t('Assign staff to collect sample')}</label>
      <div className="space-y-2">
        {active.map((s) => (
          <label key={s.id} className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 ${staffId === s.id ? 'border-brand-500 bg-brand-50' : 'border-slate-200 hover:bg-slate-50'}`}>
            <input type="radio" name="staff" className="accent-brand-600" checked={staffId === s.id} onChange={() => setStaffId(s.id)} />
            <div className="flex-1"><div className="text-sm font-medium">{s.name}</div><div className="text-xs text-slate-500">{t(s.role)} · {s.area} · {s.phone}</div></div>
            <span className="text-xs text-slate-500">{t('{count} pending pickups', { count: load(s.id) })}</span>
          </label>
        ))}
      </div>
      {!reassign && <Field label={t('Note (optional)')} className="mt-3"><input className="input" value={note} onChange={(e) => setNote(e.target.value)} /></Field>}
    </Modal>
  )
}

export function RejectModal({ request, onClose }) {
  const t = useT()
  const { rejectRequest, notify } = useStore()
  const [reason, setReason] = useState('')
  const save = () => { if (!reason.trim()) return notify(t('Enter a reason'), 'error'); rejectRequest(request.id, reason); notify(t('{id} rejected', { id: request.id })); onClose() }
  return (
    <Modal open onClose={onClose} size="sm" title={t('Reject {id}', { id: request.id })}
      footer={<><button className="btn-secondary" onClick={onClose}>{t('Cancel')}</button><button className="btn-danger" onClick={save}>{t('Reject Request')}</button></>}>
      <Field label={t('Reason for rejection *')}><textarea className="input" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder={t('e.g. Area not serviceable, slot unavailable…')} /></Field>
    </Modal>
  )
}

export default function Requests() {
  const t = useT()
  const { isMain, visibleRequests, getCustomer, getLab, getStaff, getBooking, getTest, markCollected, notify } = useStore()
  const navigate = useNavigate()
  const [tab, setTab] = useState(isMain ? 'pending' : 'all')
  const [q, setQ] = useState('')
  const [approve, setApprove] = useState(null)
  const [reject, setReject] = useState(null)

  const count = (s) => visibleRequests.filter((r) => r.status === s).length
  const list = visibleRequests
    .filter((r) => tab === 'all' || r.status === tab)
    .filter((r) => `${r.id} ${getCustomer(r.customerId).name} ${getLab(r.fromLabId).name}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  return (
    <>
      <PageHeader title={isMain ? t('Lab Requests') : t('Main Lab Requests')}
        subtitle={isMain ? t('Sample collection requests from partner labs for main lab tests') : t('Status of tests you sent to the main lab')} />
      <Tabs value={tab} onChange={setTab} tabs={[
        { value: 'all', label: t('All'), count: visibleRequests.length },
        ...['pending', 'approved', 'collected', 'completed', 'rejected'].map((s) => ({ value: s, label: t(REQ_STATUS[s].label), count: count(s) })),
      ]} />
      <Card bodyClass="">
        <div className="border-b border-slate-100 p-4"><SearchInput value={q} onChange={setQ} placeholder={t('Search request, customer or lab')} className="max-w-sm" /></div>
        {list.length === 0 ? <Empty icon={Inbox} title={t('No requests')} /> : (
          <table className="table">
            <thead><tr><th>{t('Request')}</th>{isMain && <th>{t('From Lab')}</th>}<th>{t('Customer')}</th><th>{t('Tests')}</th><th>{t('Collection')}</th><th>{t('Preferred')}</th><th>{t('Staff')}</th><th>{t('Status')}</th>{isMain && <th className="text-end">{t('Actions')}</th>}</tr></thead>
            <tbody>{list.map((r) => {
              const c = getCustomer(r.customerId)
              const b = getBooking(r.bookingId)
              const tests = b.items.filter((i) => r.itemIds.includes(i.id)).map((i) => getTest(i.testId).code)
              return (
                <tr key={r.id} className="cursor-pointer" onClick={() => navigate(`/requests/${r.id}`)}>
                  <td className="font-medium text-brand-600">{r.id}<div className="text-[11px] font-normal text-slate-400">{fmtDate(r.createdAt)}</div></td>
                  {isMain && <td className="font-medium">{getLab(r.fromLabId).name}</td>}
                  <td>{c.name}<div className="text-xs text-slate-400">{c.age} · {t(c.gender)} · {c.phone}</div></td>
                  <td className="max-w-40 truncate text-slate-600">{tests.join(', ')}</td>
                  <td><span className="inline-flex items-center gap-1 text-sm">{r.collectionType === 'home' ? <><Home size={13} className="text-sky-600" /> {t('Home')}</> : <><Building size={13} className="text-slate-500" /> {t('At Lab')}</>}</span><div className="max-w-44 truncate text-xs text-slate-400">{r.address}</div></td>
                  <td className="whitespace-nowrap text-sm">{fmtDate(r.preferredDate)}<div className="text-xs text-slate-400">{r.preferredSlot}</div></td>
                  <td className="text-sm">{r.staffId ? getStaff(r.staffId).name : <span className="text-slate-400">—</span>}</td>
                  <td><StatusBadge map={REQ_STATUS} status={r.status} /></td>
                  {isMain && <td onClick={(e) => e.stopPropagation()}><div className="flex justify-end gap-1.5">
                    {r.status === 'pending' && <><button className="btn-success btn-sm" onClick={() => setApprove(r)}><Check size={13} /> {t('Approve')}</button><button className="btn-secondary btn-sm text-rose-600" onClick={() => setReject(r)}><X size={13} /> {t('Reject')}</button></>}
                    {r.status === 'approved' && <button className="btn-primary btn-sm" onClick={() => { markCollected(r.id); notify(t('Sample marked as collected')) }}><TestTube size={13} /> {t('Mark Collected')}</button>}
                    {r.status === 'collected' && <button className="btn-secondary btn-sm" onClick={() => navigate(`/requests/${r.id}`)}>{t('Enter Results')}</button>}
                  </div></td>}
                </tr>
              )
            })}</tbody>
          </table>
        )}
      </Card>
      {approve && <ApproveModal request={approve} onClose={() => setApprove(null)} />}
      {reject && <RejectModal request={reject} onClose={() => setReject(null)} />}
    </>
  )
}
