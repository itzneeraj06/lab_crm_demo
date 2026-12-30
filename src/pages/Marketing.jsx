import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Copy, Image as ImageIcon, Megaphone, Plus, Trash2, Users } from 'lucide-react'
import { useStore } from '../store/Store'
import { useT } from '../i18n'
import { PageHeader, Card, SearchInput, Empty, Badge, StatusBadge } from '../components/ui'
import { CampaignModal, DuplicateModal, DeleteCampaignModal } from '../components/campaigns'
import { CAMPAIGN_STATUS, campaignStatus, countByStatus } from '../utils/campaigns'
import { fmtDate } from '../utils/helpers'

export default function Marketing() {
  const { visibleCampaigns } = useStore()
  const t = useT()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [modal, setModal] = useState(null) // { type, campaign }
  const close = () => setModal(null)
  const openCampaign = (id) => navigate(`/marketing/${id}`)

  const list = visibleCampaigns
    .filter((c) => (!status || campaignStatus(c) === status) && c.title.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const newButton = <button className="btn-primary" onClick={() => setModal({ type: 'new' })}><Plus size={16} /> {t('New campaign')}</button>

  return (
    <>
      <PageHeader title={t('Marketing')} subtitle={t('WhatsApp campaigns to your customers')} actions={newButton} />
      <Card bodyClass="">
        <div className="flex flex-wrap gap-3 border-b border-slate-100 p-4">
          <SearchInput value={q} onChange={setQ} placeholder={t('Search campaign title')} className="w-72" />
          <select className="input !w-44" aria-label={t('Status')} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">{t('All statuses')}</option>
            {Object.entries(CAMPAIGN_STATUS).map(([k, s]) => <option key={k} value={k}>{t(s.label)}</option>)}
          </select>
        </div>
        {list.length === 0 ? <Empty icon={Megaphone} title={t('No campaigns found')} action={visibleCampaigns.length === 0 && newButton} /> : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead><tr><th>#</th><th>{t('Campaign')}</th><th>{t('Customers')}</th><th>{t('Messages')}</th><th>{t('Status')}</th><th>{t('Sent on')}</th><th /></tr></thead>
              <tbody>
                {list.map((c, i) => {
                  const n = countByStatus(c)
                  return (
                    <tr key={c.id} className="cursor-pointer" onClick={() => openCampaign(c.id)}>
                      <td className="text-slate-400">{i + 1}</td>
                      <td>
                        <div className="flex items-center gap-3">
                          {c.image ? <img src={c.image} alt="" className="h-10 w-10 shrink-0 rounded-lg object-cover" /> : <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-400"><ImageIcon size={17} /></span>}
                          <Link to={`/marketing/${c.id}`} onClick={(e) => e.stopPropagation()} className="font-medium text-slate-800 hover:text-brand-600">{c.title}</Link>
                          {c.copyOf && <Badge>{t('Copy')}</Badge>}
                        </div>
                      </td>
                      <td><span className="inline-flex items-center gap-1.5"><Users size={14} className="text-slate-400" /> {c.recipients.length}</span></td>
                      <td className="text-slate-500">{c.lastSentAt ? t('{delivered} delivered · {read} read · {failed} failed', { delivered: n.delivered + n.read, read: n.read, failed: n.failed }) : '—'}</td>
                      <td><StatusBadge map={CAMPAIGN_STATUS} status={campaignStatus(c)} /></td>
                      <td><div>{fmtDate(c.lastSentAt)}</div><div className="text-xs text-slate-400">{t('Created {date}', { date: fmtDate(c.createdAt) })}</div></td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end gap-1">
                          <button title={t('Duplicate')} aria-label={t('Duplicate')} onClick={() => setModal({ type: 'copy', campaign: c })} className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><Copy size={16} /></button>
                          <button title={t('Delete')} aria-label={t('Delete')} onClick={() => setModal({ type: 'delete', campaign: c })} className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      {modal?.type === 'new' && <CampaignModal onClose={close} onSaved={openCampaign} />}
      {modal?.type === 'copy' && <DuplicateModal campaign={modal.campaign} onClose={close} onDone={openCampaign} />}
      {modal?.type === 'delete' && <DeleteCampaignModal campaign={modal.campaign} onClose={close} onDone={close} />}
    </>
  )
}
