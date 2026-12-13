import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Power, KeyRound } from 'lucide-react'
import { useStore } from '../store/Store'
import { PageHeader, Card, InfoRow, Badge, Empty, Tabs, StatusBadge, StatCard } from '../components/ui'
import { CredentialsModal } from './Labs'
import { REQ_STATUS, money, fmtDate, genPassword } from '../utils/helpers'
import { FlaskConical, Download, Users, Inbox } from 'lucide-react'

export default function LabDetail() {
  const { id } = useParams()
  const { db, getLab, getCustomer, updateLab, updateUser, notify } = useStore()
  const [tab, setTab] = useState('imported')
  const [creds, setCreds] = useState(null)
  const l = getLab(id)
  if (!l || l.type !== 'partner') return <Empty title="Lab not found" action={<Link className="btn-secondary" to="/labs">Back</Link>} />
  const own = db.tests.filter((t) => t.labId === id)
  const imported = db.imports.filter((i) => i.labId === id).map((i) => ({ ...db.tests.find((t) => t.id === i.testId), importedAt: i.importedAt }))
  const reqs = db.requests.filter((r) => r.fromLabId === id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const users = db.users.filter((u) => u.labId === id)
  const admin = users.find((u) => u.role === 'Admin')

  const resetPwd = () => {
    const password = genPassword()
    updateUser(admin.id, { password })
    setCreds({ labName: l.name, email: admin.email, password })
  }

  return (
    <>
      <PageHeader title={l.name} subtitle={`${l.code} · ${l.city} · Onboarded ${fmtDate(l.createdAt)}`}
        back={<Link to="/labs" className="mb-2 inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700"><ArrowLeft size={13} /> Partner Labs</Link>}
        actions={<>
          {admin && <button className="btn-secondary" onClick={resetPwd}><KeyRound size={15} /> Reset Password</button>}
          <button className={l.status === 'active' ? 'btn-danger' : 'btn-success'} onClick={() => { updateLab(id, { status: l.status === 'active' ? 'inactive' : 'active' }); notify(l.status === 'active' ? 'Lab deactivated' : 'Lab activated') }}>
            <Power size={15} /> {l.status === 'active' ? 'Deactivate' : 'Activate'}
          </button>
        </>} />

      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard label="Own Tests" value={own.length} icon={FlaskConical} />
        <StatCard label="Imported Tests" value={imported.length} icon={Download} tone="violet" />
        <StatCard label="Customers" value={db.customers.filter((c) => c.labId === id).length} icon={Users} tone="emerald" />
        <StatCard label="Requests" value={reqs.length} icon={Inbox} tone="amber" hint={`${reqs.filter((r) => r.status === 'pending').length} pending`} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6">
          <Card title="Lab Details" actions={<Badge color={l.status === 'active' ? 'emerald' : 'slate'}>{l.status}</Badge>}>
            <InfoRow label="Owner" value={l.owner} />
            <InfoRow label="Phone" value={l.phone} />
            <InfoRow label="Email" value={l.email} />
            <InfoRow label="Address" value={`${l.address}, ${l.city} ${l.pincode}`} />
            <InfoRow label="Reg. No." value={l.regNo} />
            <InfoRow label="Pathologist" value={l.pathologist} />
          </Card>
          <Card title="Users" bodyClass="divide-y divide-slate-100">
            {users.map((u) => (
              <div key={u.id} className="flex items-center justify-between px-5 py-2.5 text-sm">
                <div><div className="font-medium">{u.name}</div><div className="text-xs text-slate-400">{u.email}</div></div>
                <Badge color={u.role === 'Admin' ? 'brand' : 'slate'}>{u.role}</Badge>
              </div>
            ))}
          </Card>
        </div>
        <div className="lg:col-span-2">
          <Tabs value={tab} onChange={setTab} tabs={[{ value: 'imported', label: 'Imported Tests', count: imported.length }, { value: 'own', label: 'Own Tests', count: own.length }, { value: 'requests', label: 'Requests', count: reqs.length }]} />
          <Card bodyClass="">
            {tab !== 'requests' ? (
              <table className="table">
                <thead><tr><th>Code</th><th>Test</th><th>Category</th><th>Price</th>{tab === 'imported' && <th>Imported On</th>}</tr></thead>
                <tbody>{(tab === 'own' ? own : imported).map((t) => (
                  <tr key={t.id}><td className="font-mono text-xs">{t.code}</td><td className="font-medium">{t.name}</td><td className="text-slate-500">{t.category}</td><td>{money(t.price)}</td>{tab === 'imported' && <td className="text-slate-500">{fmtDate(t.importedAt)}</td>}</tr>
                ))}</tbody>
              </table>
            ) : reqs.length === 0 ? <Empty title="No requests yet" /> : (
              <table className="table">
                <thead><tr><th>Request</th><th>Customer</th><th>Tests</th><th>Date</th><th>Status</th></tr></thead>
                <tbody>{reqs.map((r) => (
                  <tr key={r.id}><td><Link className="font-medium text-brand-600 hover:underline" to={`/requests/${r.id}`}>{r.id}</Link></td><td>{getCustomer(r.customerId).name}</td><td>{r.itemIds.length}</td><td className="text-slate-500">{fmtDate(r.createdAt)}</td><td><StatusBadge map={REQ_STATUS} status={r.status} /></td></tr>
                ))}</tbody>
              </table>
            )}
          </Card>
        </div>
      </div>
      {creds && <CredentialsModal creds={creds} onClose={() => setCreds(null)} />}
    </>
  )
}
