import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Phone, MapPin, Home, Building } from 'lucide-react'
import { useStore } from '../store/Store'
import { PageHeader, Card, Badge, Modal, Field, Avatar, StatusBadge, Empty, Tabs } from '../components/ui'
import { REQ_STATUS, fmtDate } from '../utils/helpers'

const STATUS = { active: ['Active', 'emerald'], 'on-leave': ['On Leave', 'amber'], inactive: ['Inactive', 'slate'] }

export default function Staff() {
  const { db, getCustomer, getLab, addStaff, updateStaff, notify } = useStore()
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState('tasks')
  const [f, setF] = useState({ name: '', phone: '', role: 'Phlebotomist', area: '' })

  // Collection tasks = approved partner requests + main lab's own home collections
  const reqTasks = db.requests.filter((r) => ['approved', 'pending'].includes(r.status)).map((r) => ({
    key: r.id, link: `/requests/${r.id}`, ref: r.id, source: getLab(r.fromLabId).name, customer: getCustomer(r.customerId),
    type: r.collectionType, address: r.address, date: r.preferredDate, slot: r.preferredSlot, staffId: r.staffId, status: r.status,
  }))
  const homeTasks = db.bookings.filter((b) => b.labId === 'lab-main' && b.collectionType === 'home' && b.items.some((i) => i.status === 'sample-pending')).map((b) => ({
    key: b.id, link: `/bookings/${b.id}`, ref: b.id, source: 'Direct customer', customer: getCustomer(b.customerId),
    type: 'home', address: b.collectionAddress, date: b.createdAt, slot: '', staffId: b.staffId, status: 'approved',
  }))
  const tasks = [...reqTasks, ...homeTasks].sort((a, b) => a.date.localeCompare(b.date))

  const save = (e) => { e.preventDefault(); addStaff(f); notify('Staff added'); setOpen(false); setF({ name: '', phone: '', role: 'Phlebotomist', area: '' }) }

  return (
    <>
      <PageHeader title="Staff & Sample Collection" subtitle="Manage collection staff and see who is going where"
        actions={<button className="btn-primary" onClick={() => setOpen(true)}><Plus size={16} /> Add Staff</button>} />

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
        {db.staff.map((s) => {
          const assigned = tasks.filter((t) => t.staffId === s.id).length
          return (
            <div key={s.id} className="card p-4">
              <div className="flex items-center gap-3"><Avatar name={s.name} /><div className="min-w-0"><div className="truncate text-sm font-semibold">{s.name}</div><div className="text-xs text-slate-500">{s.role}</div></div></div>
              <div className="mt-3 space-y-1 text-xs text-slate-500">
                <div className="flex items-center gap-1.5"><Phone size={12} />{s.phone}</div>
                <div className="flex items-center gap-1.5"><MapPin size={12} />{s.area}</div>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <Badge color={STATUS[s.status][1]}>{STATUS[s.status][0]}</Badge>
                <span className="text-xs font-medium text-slate-600">{assigned} pickups</span>
              </div>
              <select className="input mt-3 py-1 text-xs" value={s.status} onChange={(e) => { updateStaff(s.id, { status: e.target.value }); notify('Staff status updated') }}>
                <option value="active">Active</option><option value="on-leave">On Leave</option><option value="inactive">Inactive</option>
              </select>
            </div>
          )
        })}
      </div>

      <Tabs value={tab} onChange={setTab} tabs={[{ value: 'tasks', label: 'Open Collection Tasks', count: tasks.length }, { value: 'unassigned', label: 'Unassigned', count: tasks.filter((t) => !t.staffId).length }]} />
      <Card bodyClass="">
        {(() => {
          const list = tab === 'tasks' ? tasks : tasks.filter((t) => !t.staffId)
          if (!list.length) return <Empty title="No open collection tasks" />
          return (
            <table className="table">
              <thead><tr><th>Reference</th><th>Source</th><th>Customer</th><th>Where</th><th>When</th><th>Staff</th><th>Status</th></tr></thead>
              <tbody>{list.map((t) => (
                <tr key={t.key}>
                  <td><Link to={t.link} className="font-medium text-brand-600 hover:underline">{t.ref}</Link></td>
                  <td className="text-sm">{t.source}</td>
                  <td>{t.customer.name}<div className="text-xs text-slate-400">{t.customer.phone}</div></td>
                  <td><span className="inline-flex items-center gap-1 text-sm">{t.type === 'home' ? <Home size={13} className="text-sky-600" /> : <Building size={13} />} {t.type === 'home' ? 'Home' : 'Partner Lab'}</span><div className="max-w-52 truncate text-xs text-slate-400">{t.address}</div></td>
                  <td className="whitespace-nowrap text-sm">{fmtDate(t.date)}<div className="text-xs text-slate-400">{t.slot}</div></td>
                  <td>{t.staffId ? db.staff.find((s) => s.id === t.staffId)?.name : <Badge color="rose">Unassigned</Badge>}</td>
                  <td><StatusBadge map={REQ_STATUS} status={t.status} /></td>
                </tr>
              ))}</tbody>
            </table>
          )
        })()}
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="Add Staff" size="sm"
        footer={<><button className="btn-secondary" onClick={() => setOpen(false)}>Cancel</button><button className="btn-primary" form="staff-form">Save</button></>}>
        <form id="staff-form" onSubmit={save} className="space-y-3">
          <Field label="Name *"><input className="input" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
          <Field label="Phone *"><input className="input" required value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
          <Field label="Role"><select className="input" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}><option>Phlebotomist</option><option>Field Executive</option><option>Lab Technician</option></select></Field>
          <Field label="Service Area"><input className="input" value={f.area} onChange={(e) => setF({ ...f, area: e.target.value })} placeholder="e.g. Noida / Ghaziabad" /></Field>
        </form>
      </Modal>
    </>
  )
}
