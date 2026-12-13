import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Building2, Copy, KeyRound } from 'lucide-react'
import { useStore } from '../store/Store'
import { PageHeader, Card, SearchInput, Badge, Empty, Modal, Field } from '../components/ui'
import { fmtDate, genPassword } from '../utils/helpers'
import { useT } from '../i18n'

export function CredentialsModal({ creds, onClose }) {
  const t = useT()
  const { notify } = useStore()
  const text = `${t('Login URL')}: ${window.location.origin}/login\n${t('Email')}: ${creds.email}\n${t('Password')}: ${creds.password}`
  const [sharePre, sharePost] = t('Share these credentials with {lab}.').split('{lab}')
  return (
    <Modal open onClose={onClose} size="sm" title={t('Lab Login Credentials')}
      footer={<><button className="btn-secondary" onClick={() => { navigator.clipboard?.writeText(text); notify(t('Credentials copied')) }}><Copy size={15} /> {t('Copy')}</button><button className="btn-primary" onClick={onClose}>{t('Done')}</button></>}>
      <div className="flex items-center gap-2 text-sm text-slate-600"><KeyRound size={16} className="text-brand-600" /> {sharePre}<b>{creds.labName}</b>{sharePost}</div>
      <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-slate-900 p-4 text-sm text-emerald-300">{text}</pre>
    </Modal>
  )
}

function AddLabModal({ onClose, onCreated }) {
  const t = useT()
  const { addLab, db, notify } = useStore()
  const [f, setF] = useState({ name: '', code: '', owner: '', phone: '', email: '', address: '', city: '', pincode: '', regNo: '', pathologist: '' })
  const [admin, setAdmin] = useState({ name: '', email: '', password: genPassword() })
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const save = (e) => {
    e.preventDefault()
    if (db.users.some((u) => u.email.toLowerCase() === admin.email.toLowerCase())) return notify(t('Login email already in use'), 'error')
    addLab(f, { ...admin, name: admin.name || f.owner })
    notify(t('{name} onboarded', { name: f.name }))
    onCreated({ labName: f.name, email: admin.email, password: admin.password })
  }
  return (
    <Modal open onClose={onClose} size="lg" title={t('Onboard New Partner Lab')}
      footer={<><button className="btn-secondary" onClick={onClose}>{t('Cancel')}</button><button className="btn-primary" form="lab-form">{t('Create Lab & Credentials')}</button></>}>
      <form id="lab-form" onSubmit={save} className="space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <Field label={t('Lab Name *')} className="col-span-2"><input className="input" required value={f.name} onChange={set('name')} /></Field>
          <Field label={t('Lab Code *')}><input className="input uppercase" required maxLength={6} value={f.code} onChange={(e) => setF({ ...f, code: e.target.value.toUpperCase() })} /></Field>
          <Field label={t('Registration No.')}><input className="input" value={f.regNo} onChange={set('regNo')} /></Field>
          <Field label={t('Owner / Contact Person *')}><input className="input" required value={f.owner} onChange={set('owner')} /></Field>
          <Field label={t('Pathologist (for report letterhead)')}><input className="input" value={f.pathologist} onChange={set('pathologist')} placeholder={t('Dr. Name, MD (Pathology)')} /></Field>
          <Field label={t('Phone *')}><input className="input" required value={f.phone} onChange={set('phone')} /></Field>
          <Field label={t('Email *')}><input className="input" type="email" required value={f.email} onChange={set('email')} /></Field>
          <Field label={t('Address')} className="col-span-2"><input className="input" value={f.address} onChange={set('address')} /></Field>
          <Field label={t('City *')}><input className="input" required value={f.city} onChange={set('city')} /></Field>
          <Field label={t('Pincode')}><input className="input" value={f.pincode} onChange={set('pincode')} /></Field>
        </div>
        <div className="rounded-lg border border-brand-200 bg-brand-50/40 p-4">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-brand-800"><KeyRound size={15} /> {t('Admin Login Credentials')}</div>
          <div className="grid grid-cols-3 gap-3">
            <Field label={t('Admin Name')}><input className="input" value={admin.name} placeholder={f.owner} onChange={(e) => setAdmin({ ...admin, name: e.target.value })} /></Field>
            <Field label={t('Login Email *')}><input className="input" type="email" required value={admin.email} onChange={(e) => setAdmin({ ...admin, email: e.target.value })} /></Field>
            <Field label={t('Password *')}><div className="flex gap-1"><input className="input" required value={admin.password} onChange={(e) => setAdmin({ ...admin, password: e.target.value })} /><button type="button" className="btn-secondary btn-sm" onClick={() => setAdmin({ ...admin, password: genPassword() })}>{t('Gen')}</button></div></Field>
          </div>
        </div>
      </form>
    </Modal>
  )
}

export default function Labs() {
  const t = useT()
  const { db } = useStore()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [creds, setCreds] = useState(null)
  const labs = db.labs.filter((l) => l.type === 'partner' && `${l.name} ${l.city} ${l.owner}`.toLowerCase().includes(q.toLowerCase()))

  return (
    <>
      <PageHeader title={t('Partner Labs')} subtitle={t('Onboard and manage labs associated with your main lab')}
        actions={<button className="btn-primary" onClick={() => setOpen(true)}><Plus size={16} /> {t('Add Lab')}</button>} />
      <Card bodyClass="">
        <div className="border-b border-slate-100 p-4"><SearchInput value={q} onChange={setQ} placeholder={t('Search lab, city, owner')} className="max-w-sm" /></div>
        {labs.length === 0 ? <Empty icon={Building2} title={t('No partner labs')} /> : (
          <table className="table">
            <thead><tr><th>{t('Lab')}</th><th>{t('Owner')}</th><th>{t('Contact')}</th><th>{t('City')}</th><th>{t('Own Tests')}</th><th>{t('Imported')}</th><th>{t('Customers')}</th><th>{t('Requests')}</th><th>{t('Onboarded')}</th><th>{t('Status')}</th></tr></thead>
            <tbody>{labs.map((l) => (
              <tr key={l.id} className="cursor-pointer" onClick={() => navigate(`/labs/${l.id}`)}>
                <td><div className="font-medium text-slate-800">{l.name}</div><div className="font-mono text-xs text-slate-400">{l.code}</div></td>
                <td>{l.owner}</td>
                <td className="text-sm">{l.phone}<div className="text-xs text-slate-400">{l.email}</div></td>
                <td>{l.city}</td>
                <td>{db.tests.filter((x) => x.labId === l.id).length}</td>
                <td>{db.imports.filter((i) => i.labId === l.id).length}</td>
                <td>{db.customers.filter((c) => c.labId === l.id).length}</td>
                <td>{db.requests.filter((r) => r.fromLabId === l.id).length}</td>
                <td className="text-slate-500">{fmtDate(l.createdAt)}</td>
                <td><Badge color={l.status === 'active' ? 'emerald' : 'slate'}>{l.status === 'active' ? t('Active') : t('Inactive')}</Badge></td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </Card>
      {open && <AddLabModal onClose={() => setOpen(false)} onCreated={(c) => { setOpen(false); setCreds(c) }} />}
      {creds && <CredentialsModal creds={creds} onClose={() => setCreds(null)} />}
    </>
  )
}
