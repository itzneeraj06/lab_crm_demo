import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Power, KeyRound } from 'lucide-react'
import { useStore } from '../store/Store'
import { PageHeader, Card, InfoRow, Badge, Empty, Tabs, StatusBadge, StatCard } from '../components/ui'
import { CredentialsModal } from './Labs'
import { REQ_STATUS, money, fmtDate, genPassword } from '../utils/helpers'
import { FlaskConical, Download, Users, Inbox } from 'lucide-react'
import { useT } from '../i18n'

export default function LabDetail() {
  const t = useT()
  const { id } = useParams()
  const { db, getLab, getCustomer, updateLab, updateUser, notify } = useStore()
  const [tab, setTab] = useState('imported')
  const [creds, setCreds] = useState(null)
  const l = getLab(id)
  if (!l || l.type !== 'partner') return <Empty title={t('Lab not found')} action={<Link className="btn-secondary" to="/labs">{t('Back')}</Link>} />
  const own = db.tests.filter((x) => x.labId === id)
  const imported = db.imports.filter((i) => i.labId === id).map((i) => ({ ...db.tests.find((x) => x.id === i.testId), importedAt: i.importedAt }))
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
      <PageHeader title={l.name} subtitle={`${l.code} · ${l.city} · ${t('Onboarded {date}', { date: fmtDate(l.createdAt) })}`}
        back={<Link to="/labs" className="mb-2 inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700"><ArrowLeft size={13} /> {t('Partner Labs')}</Link>}
        actions={<>
          {admin && <button className="btn-secondary" onClick={resetPwd}><KeyRound size={15} /> {t('Reset Password')}</button>}
          <button className={l.status === 'active' ? 'btn-danger' : 'btn-success'} onClick={() => { updateLab(id, { status: l.status === 'active' ? 'inactive' : 'active' }); notify(l.status === 'active' ? t('Lab deactivated') : t('Lab activated')) }}>
            <Power size={15} /> {l.status === 'active' ? t('Deactivate') : t('Activate')}
          </button>
        </>} />

      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard label={t('Own Tests')} value={own.length} icon={FlaskConical} />
        <StatCard label={t('Imported Tests')} value={imported.length} icon={Download} tone="violet" />
        <StatCard label={t('Customers')} value={db.customers.filter((c) => c.labId === id).length} icon={Users} tone="emerald" />
        <StatCard label={t('Requests')} value={reqs.length} icon={Inbox} tone="amber" hint={t('{count} pending', { count: reqs.filter((r) => r.status === 'pending').length })} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6">
          <Card title={t('Lab Details')} actions={<Badge color={l.status === 'active' ? 'emerald' : 'slate'}>{l.status === 'active' ? t('Active') : t('Inactive')}</Badge>}>
            <InfoRow label={t('Owner')} value={l.owner} />
            <InfoRow label={t('Phone')} value={l.phone} />
            <InfoRow label={t('Email')} value={l.email} />
            <InfoRow label={t('Address')} value={`${l.address}, ${l.city} ${l.pincode}`} />
            <InfoRow label={t('Reg. No.')} value={l.regNo} />
            <InfoRow label={t('Pathologist')} value={l.pathologist} />
          </Card>
          <Card title={t('Users')} bodyClass="divide-y divide-slate-100">
            {users.map((u) => (
              <div key={u.id} className="flex items-center justify-between px-5 py-2.5 text-sm">
                <div><div className="font-medium">{u.name}</div><div className="text-xs text-slate-400">{u.email}</div></div>
                <Badge color={u.role === 'Admin' ? 'brand' : 'slate'}>{t(u.role)}</Badge>
              </div>
            ))}
          </Card>
        </div>
        <div className="lg:col-span-2">
          <Tabs value={tab} onChange={setTab} tabs={[{ value: 'imported', label: t('Imported Tests'), count: imported.length }, { value: 'own', label: t('Own Tests'), count: own.length }, { value: 'requests', label: t('Requests'), count: reqs.length }]} />
          <Card bodyClass="">
            {tab !== 'requests' ? (
              <table className="table">
                <thead><tr><th>{t('Code')}</th><th>{t('Test')}</th><th>{t('Category')}</th><th>{t('Price')}</th>{tab === 'imported' && <th>{t('Imported On')}</th>}</tr></thead>
                <tbody>{(tab === 'own' ? own : imported).map((t) => (
                  <tr key={t.id}><td className="font-mono text-xs">{t.code}</td><td className="font-medium">{t.name}</td><td className="text-slate-500">{t.category}</td><td>{money(t.price)}</td>{tab === 'imported' && <td className="text-slate-500">{fmtDate(t.importedAt)}</td>}</tr>
                ))}</tbody>
              </table>
            ) : reqs.length === 0 ? <Empty title={t('No requests yet')} /> : (
              <table className="table">
                <thead><tr><th>{t('Request')}</th><th>{t('Customer')}</th><th>{t('Tests')}</th><th>{t('Date')}</th><th>{t('Status')}</th></tr></thead>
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
