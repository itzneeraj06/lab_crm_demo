import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Phone, MapPin, Home, Building } from 'lucide-react'
import { useStore } from '../store/Store'
import { PageHeader, Card, Badge, Modal, Field, Avatar, StatusBadge, Empty, Tabs } from '../components/ui'
import { REQ_STATUS, fmtDate } from '../utils/helpers'
import { useT } from '../i18n'

const STATUS = { active: ['Active', 'emerald'], 'on-leave': ['On Leave', 'amber'], inactive: ['Inactive', 'slate'] }

export default function Staff() {
  const t = useT()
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
    key: b.id, link: `/bookings/${b.id}`, ref: b.id, source: 'Direct customer', direct: true, customer: getCustomer(b.customerId),
    type: 'home', address: b.collectionAddress, date: b.createdAt, slot: '', staffId: b.staffId, status: 'approved',
  }))
  const tasks = [...reqTasks, ...homeTasks].sort((a, b) => a.date.localeCompare(b.date))

  const save = (e) => { e.preventDefault(); addStaff(f); notify(t('Staff added')); setOpen(false); setF({ name: '', phone: '', role: 'Phlebotomist', area: '' }) }

  return (
    <>
      <PageHeader title={t('Staff & Sample Collection')} subtitle={t('Manage collection staff and see who is going where')}
        actions={<button className="btn-primary" onClick={() => setOpen(true)}><Plus size={16} /> {t('Add Staff')}</button>} />

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
        {db.staff.map((s) => {
          const assigned = tasks.filter((task) => task.staffId === s.id).length
          return (
            <div key={s.id} className="card p-4">
              <div className="flex items-center gap-3"><Avatar name={s.name} /><div className="min-w-0"><div className="truncate text-sm font-semibold">{s.name}</div><div className="text-xs text-slate-500">{t(s.role)}</div></div></div>
              <div className="mt-3 space-y-1 text-xs text-slate-500">
                <div className="flex items-center gap-1.5"><Phone size={12} />{s.phone}</div>
                <div className="flex items-center gap-1.5"><MapPin size={12} />{s.area}</div>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <Badge color={STATUS[s.status][1]}>{t(STATUS[s.status][0])}</Badge>
                <span className="text-xs font-medium text-slate-600">{t('{count} pickups', { count: assigned })}</span>
              </div>
              <select className="input mt-3 py-1 text-xs" value={s.status} onChange={(e) => { updateStaff(s.id, { status: e.target.value }); notify(t('Staff status updated')) }}>
                <option value="active">{t('Active')}</option><option value="on-leave">{t('On Leave')}</option><option value="inactive">{t('Inactive')}</option>
              </select>
            </div>
          )
        })}
      </div>

      <Tabs value={tab} onChange={setTab} tabs={[{ value: 'tasks', label: t('Open Collection Tasks'), count: tasks.length }, { value: 'unassigned', label: t('Unassigned'), count: tasks.filter((task) => !task.staffId).length }]} />
      <Card bodyClass="">
        {(() => {
          const list = tab === 'tasks' ? tasks : tasks.filter((task) => !task.staffId)
          if (!list.length) return <Empty title={t('No open collection tasks')} />
          return (
            <table className="table">
              <thead><tr><th>{t('Reference')}</th><th>{t('Source')}</th><th>{t('Customer')}</th><th>{t('Where')}</th><th>{t('When')}</th><th>{t('Staff')}</th><th>{t('Status')}</th></tr></thead>
              <tbody>{list.map((task) => (
                <tr key={task.key}>
                  <td><Link to={task.link} className="font-medium text-brand-600 hover:underline">{task.ref}</Link></td>
                  <td className="text-sm">{task.direct ? t('Direct customer') : task.source}</td>
                  <td>{task.customer.name}<div className="text-xs text-slate-400">{task.customer.phone}</div></td>
                  <td><span className="inline-flex items-center gap-1 text-sm">{task.type === 'home' ? <Home size={13} className="text-sky-600" /> : <Building size={13} />} {task.type === 'home' ? t('Home') : t('Partner Lab')}</span><div className="max-w-52 truncate text-xs text-slate-400">{task.address}</div></td>
                  <td className="whitespace-nowrap text-sm">{fmtDate(task.date)}<div className="text-xs text-slate-400">{task.slot}</div></td>
                  <td>{task.staffId ? db.staff.find((s) => s.id === task.staffId)?.name : <Badge color="rose">{t('Unassigned')}</Badge>}</td>
                  <td><StatusBadge map={REQ_STATUS} status={task.status} /></td>
                </tr>
              ))}</tbody>
            </table>
          )
        })()}
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title={t('Add Staff')} size="sm"
        footer={<><button className="btn-secondary" onClick={() => setOpen(false)}>{t('Cancel')}</button><button className="btn-primary" form="staff-form">{t('Save')}</button></>}>
        <form id="staff-form" onSubmit={save} className="space-y-3">
          <Field label={t('Name *')}><input className="input" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
          <Field label={t('Phone *')}><input className="input" required value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
          <Field label={t('Role')}><select className="input" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}><option value="Phlebotomist">{t('Phlebotomist')}</option><option value="Field Executive">{t('Field Executive')}</option><option value="Lab Technician">{t('Lab Technician')}</option></select></Field>
          <Field label={t('Service Area')}><input className="input" value={f.area} onChange={(e) => setF({ ...f, area: e.target.value })} placeholder={t('e.g. Noida / Ghaziabad')} /></Field>
        </form>
      </Modal>
    </>
  )
}
