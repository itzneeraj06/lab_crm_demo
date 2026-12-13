import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Users } from 'lucide-react'
import { useStore } from '../store/Store'
import { PageHeader, Card, SearchInput, Tabs, Badge, Empty, Avatar } from '../components/ui'
import { CustomerModal } from '../components/shared'
import { fmtDate } from '../utils/helpers'
import { useT } from '../i18n'

export default function Customers() {
  const { lab, isMain, visibleCustomers, visibleBookings, getLab } = useStore()
  const navigate = useNavigate()
  const t = useT()
  const [q, setQ] = useState('')
  const [tab, setTab] = useState('all')
  const [open, setOpen] = useState(false)

  const list = visibleCustomers
    .filter((c) => tab === 'all' || (tab === 'own' ? c.labId === lab.id : c.labId !== lab.id))
    .filter((c) => `${c.name} ${c.phone} ${c.email}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  return (
    <>
      <PageHeader title={t('Customers')} subtitle={isMain ? t('Your customers and customers referred by partner labs') : t('All customers registered at your lab')}
        actions={<button className="btn-primary" onClick={() => setOpen(true)}><Plus size={16} /> {t('Add Customer')}</button>} />
      {isMain && <Tabs value={tab} onChange={setTab} tabs={[
        { value: 'all', label: t('All'), count: visibleCustomers.length },
        { value: 'own', label: t('My Customers'), count: visibleCustomers.filter((c) => c.labId === lab.id).length },
        { value: 'referred', label: t('Referred by Partner Labs'), count: visibleCustomers.filter((c) => c.labId !== lab.id).length },
      ]} />}
      <Card bodyClass="">
        <div className="border-b border-slate-100 p-4"><SearchInput value={q} onChange={setQ} placeholder={t('Search by name, mobile or email')} className="max-w-sm" /></div>
        {list.length === 0 ? <Empty icon={Users} title={t('No customers found')} /> : (
          <table className="table">
            <thead><tr><th>{t('Customer')}</th><th>{t('Age / Sex')}</th><th>{t('Mobile')}</th><th>{t('Bookings')}</th>{isMain && <th>{t('Source')}</th>}<th>{t('Registered')}</th></tr></thead>
            <tbody>
              {list.map((c) => (
                <tr key={c.id} className="cursor-pointer" onClick={() => navigate(`/customers/${c.id}`)}>
                  <td><div className="flex items-center gap-3"><Avatar name={c.name} /><div><div className="font-medium text-slate-800">{c.name}</div><div className="text-xs text-slate-400">{c.email || c.address}</div></div></div></td>
                  <td>{c.age} · {t(c.gender)}</td>
                  <td>{c.phone}</td>
                  <td>{visibleBookings.filter((b) => b.customerId === c.id).length}</td>
                  {isMain && <td>{c.labId === lab.id ? <Badge color="brand">{t('Direct')}</Badge> : <Badge color="violet">{getLab(c.labId).name}</Badge>}</td>}
                  <td className="text-slate-500">{fmtDate(c.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
      {open && <CustomerModal open onClose={() => setOpen(false)} onSaved={(id) => navigate(`/customers/${id}`)} />}
    </>
  )
}
