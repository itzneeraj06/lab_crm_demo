import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useStore } from '../store/Store'
import { PageHeader, Card, Field, Tabs, Badge, Modal } from '../components/ui'
import { genPassword } from '../utils/helpers'

export default function Settings() {
  const { lab, user, db, updateLab, addUser, updateUser, notify } = useStore()
  const [tab, setTab] = useState('profile')
  const [f, setF] = useState(lab)
  const [open, setOpen] = useState(false)
  const [u, setU] = useState({ name: '', email: '', password: genPassword(), role: 'Front Desk' })
  const users = db.users.filter((x) => x.labId === lab.id)
  const isAdmin = user.role === 'Admin'
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const saveProfile = (e) => { e.preventDefault(); updateLab(lab.id, f); notify('Lab profile updated') }
  const saveUser = (e) => {
    e.preventDefault()
    if (db.users.some((x) => x.email.toLowerCase() === u.email.toLowerCase())) return notify('Email already in use', 'error')
    addUser({ ...u, labId: lab.id }); notify('User added'); setOpen(false); setU({ name: '', email: '', password: genPassword(), role: 'Front Desk' })
  }

  return (
    <>
      <PageHeader title="Settings" subtitle="Lab profile (used on report letterhead) and user access" />
      <Tabs value={tab} onChange={setTab} tabs={[{ value: 'profile', label: 'Lab Profile' }, { value: 'users', label: 'Users', count: users.length }]} />
      {tab === 'profile' && (
        <Card className="max-w-3xl">
          <form onSubmit={saveProfile} className="grid grid-cols-2 gap-4">
            <Field label="Lab Name" className="col-span-2"><input className="input" value={f.name} onChange={set('name')} disabled={!isAdmin} /></Field>
            <Field label="Owner"><input className="input" value={f.owner} onChange={set('owner')} disabled={!isAdmin} /></Field>
            <Field label="Registration No."><input className="input" value={f.regNo} onChange={set('regNo')} disabled={!isAdmin} /></Field>
            <Field label="Phone"><input className="input" value={f.phone} onChange={set('phone')} disabled={!isAdmin} /></Field>
            <Field label="Email"><input className="input" value={f.email} onChange={set('email')} disabled={!isAdmin} /></Field>
            <Field label="Address" className="col-span-2"><input className="input" value={f.address} onChange={set('address')} disabled={!isAdmin} /></Field>
            <Field label="City"><input className="input" value={f.city} onChange={set('city')} disabled={!isAdmin} /></Field>
            <Field label="Pincode"><input className="input" value={f.pincode} onChange={set('pincode')} disabled={!isAdmin} /></Field>
            <Field label="Consultant Pathologist (signs reports)" className="col-span-2"><input className="input" value={f.pathologist} onChange={set('pathologist')} disabled={!isAdmin} /></Field>
            {isAdmin && <div className="col-span-2"><button className="btn-primary">Save Changes</button></div>}
          </form>
        </Card>
      )}
      {tab === 'users' && (
        <Card bodyClass="" title="Lab Users" actions={isAdmin && <button className="btn-primary btn-sm" onClick={() => setOpen(true)}><Plus size={14} /> Add User</button>}>
          <table className="table">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th>{isAdmin && <th className="text-right">Actions</th>}</tr></thead>
            <tbody>{users.map((x) => (
              <tr key={x.id}>
                <td className="font-medium">{x.name}{x.id === user.id && <span className="ml-1 text-xs text-slate-400">(you)</span>}</td>
                <td>{x.email}</td>
                <td><Badge color={x.role === 'Admin' ? 'brand' : 'slate'}>{x.role}</Badge></td>
                <td><Badge color={x.active ? 'emerald' : 'slate'}>{x.active ? 'Active' : 'Disabled'}</Badge></td>
                {isAdmin && <td className="text-right">{x.id !== user.id && <button className="btn-secondary btn-sm" onClick={() => { updateUser(x.id, { active: !x.active }); notify('User updated') }}>{x.active ? 'Disable' : 'Enable'}</button>}</td>}
              </tr>
            ))}</tbody>
          </table>
        </Card>
      )}
      <Modal open={open} onClose={() => setOpen(false)} size="sm" title="Add User"
        footer={<><button className="btn-secondary" onClick={() => setOpen(false)}>Cancel</button><button className="btn-primary" form="user-form">Create User</button></>}>
        <form id="user-form" onSubmit={saveUser} className="space-y-3">
          <Field label="Name *"><input className="input" required value={u.name} onChange={(e) => setU({ ...u, name: e.target.value })} /></Field>
          <Field label="Login Email *"><input className="input" type="email" required value={u.email} onChange={(e) => setU({ ...u, email: e.target.value })} /></Field>
          <Field label="Password *"><input className="input" required value={u.password} onChange={(e) => setU({ ...u, password: e.target.value })} /></Field>
          <Field label="Role"><select className="input" value={u.role} onChange={(e) => setU({ ...u, role: e.target.value })}><option>Admin</option><option>Front Desk</option><option>Technician</option></select></Field>
        </form>
      </Modal>
    </>
  )
}
