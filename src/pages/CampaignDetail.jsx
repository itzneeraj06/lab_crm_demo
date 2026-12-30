import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Copy, Pencil, Send, Trash2, UserPlus, Users } from 'lucide-react'
import { useStore } from '../store/Store'
import { useT } from '../i18n'
import { PageHeader, Card, SearchInput, Empty, InfoRow, StatusBadge } from '../components/ui'
import { CampaignModal, DuplicateModal, DeleteCampaignModal, AddRecipientsModal } from '../components/campaigns'
import { CAMPAIGN_STATUS, MESSAGE_STATUS, campaignStatus, countByStatus } from '../utils/campaigns'
import { fmtDateTime } from '../utils/helpers'

const TILES = {
  all: 'bg-slate-100 text-slate-700', pending: 'bg-amber-50 text-amber-700', sent: 'bg-emerald-50 text-emerald-700',
  delivered: 'bg-blue-50 text-blue-700', read: 'bg-violet-50 text-violet-700', failed: 'bg-rose-50 text-rose-700',
}

export default function CampaignDetail() {
  const { id } = useParams()
  const { visibleCampaigns, getCustomer, runCampaign, removeCampaignRecipient, notify } = useStore()
  const t = useT()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState('all')
  const [modal, setModal] = useState(null)
  const close = () => setModal(null)

  const back = <Link to="/marketing" className="mb-2 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700"><ArrowLeft size={15} /> {t('All campaigns')}</Link>
  const c = visibleCampaigns.find((x) => x.id === id)
  if (!c) return <PageHeader title={t('Campaign not found')} back={back} />

  const n = countByStatus(c)
  const total = c.recipients.length
  const processed = total - n.pending
  const rows = c.recipients
    .map((r) => ({ ...r, customer: getCustomer(r.customerId) }))
    .filter((r) => r.customer && (filter === 'all' || r.status === filter))
    .filter((r) => `${r.customer.name} ${r.customer.phone}`.toLowerCase().includes(q.trim().toLowerCase()))
  const send = () => { runCampaign(c.id); notify(t('Sending campaign…')) }

  return (
    <>
      <PageHeader back={back}
        title={<span className="flex flex-wrap items-center gap-2">{c.title} <StatusBadge map={CAMPAIGN_STATUS} status={campaignStatus(c)} /></span>}
        actions={<>
          <button className="btn-secondary" onClick={() => setModal('copy')} disabled={!total}><Copy size={15} /> {t('Duplicate')}</button>
          <button className="btn-secondary !text-rose-600" onClick={() => setModal('delete')}><Trash2 size={15} /> {t('Delete')}</button>
          {(c.sending || n.pending > 0) && <button className="btn-whatsapp" disabled={c.sending} onClick={send}><Send size={15} /> {c.sending ? t('Sending…') : t('Send now ({count})', { count: n.pending })}</button>}
        </>} />

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {Object.entries(TILES).map(([k, cls]) => (
          <button key={k} onClick={() => setFilter(k)} aria-pressed={filter === k} className={`rounded-xl p-4 text-start transition ${cls} ${filter === k ? 'ring-2 ring-current' : 'hover:brightness-95'}`}>
            <div className="text-xs font-medium">{k === 'all' ? t('Total') : t(MESSAGE_STATUS[k].label)}</div>
            <div className="text-2xl font-semibold">{k === 'all' ? total : n[k]}</div>
          </button>
        ))}
      </div>
      {c.sending && (
        <div className="mb-6">
          <div className="mb-1 text-xs text-slate-500">{t('{done} of {total} processed', { done: processed, total })}</div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-[#25D366] transition-all duration-500" style={{ width: `${(processed / total) * 100}%` }} /></div>
        </div>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-5">
        <Card title={t('Campaign details')} className="lg:col-span-2" actions={!c.sending && <button title={t('Edit campaign')} aria-label={t('Edit campaign')} onClick={() => setModal('edit')} className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><Pencil size={15} /></button>}>
          <div className="rounded-xl bg-[#efeae2] p-4">
            <div className="max-w-xs rounded-lg bg-white p-1.5 shadow-sm">
              {c.image && <img src={c.image} alt="" className="w-full rounded-md" />}
              <div dir="auto" className="whitespace-pre-wrap break-words px-1.5 py-1.5 text-sm text-slate-800">{c.caption}</div>
            </div>
          </div>
          <div className="mt-4 divide-y divide-slate-100">
            <InfoRow label={t('Customers')} value={String(total)} />
            <InfoRow label={t('Created by')} value={c.createdBy} />
            <InfoRow label={t('Created on')} value={fmtDateTime(c.createdAt)} />
            <InfoRow label={t('Last sent')} value={fmtDateTime(c.lastSentAt)} />
          </div>
        </Card>

        <Card title={`${t('Customers')} (${rows.length})`} className="lg:col-span-3" bodyClass=""
          actions={<button className="btn-secondary btn-sm" disabled={c.sending} onClick={() => setModal('add')}><UserPlus size={14} /> {t('Add')}</button>}>
          <div className="border-b border-slate-100 p-4"><SearchInput value={q} onChange={setQ} placeholder={t('Search name or number')} /></div>
          {rows.length === 0 ? <Empty icon={Users} title={t('No customers found')} /> : (
            <div className="max-h-[36rem] overflow-auto">
              <table className="table">
                <thead><tr><th>#</th><th>{t('Name')}</th><th>{t('Phone')}</th><th>{t('Status')}</th><th>{t('Updated')}</th><th /></tr></thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={r.customerId}>
                      <td className="text-slate-400">{i + 1}</td>
                      <td><Link to={`/customers/${r.customerId}`} className="font-medium text-slate-800 hover:text-brand-600">{r.customer.name}</Link></td>
                      <td><span className="ltr">{r.customer.phone}</span></td>
                      <td><StatusBadge map={MESSAGE_STATUS} status={r.status} /></td>
                      <td className="text-xs text-slate-500">{fmtDateTime(r.updatedAt)}</td>
                      <td>{r.status === 'pending' && !c.sending && <button title={t('Remove')} aria-label={t('Remove')} onClick={() => removeCampaignRecipient(c.id, r.customerId)} className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={15} /></button>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      {modal === 'edit' && <CampaignModal campaign={c} onClose={close} />}
      {modal === 'copy' && <DuplicateModal campaign={c} onClose={close} onDone={(newId) => { close(); setFilter('all'); navigate(`/marketing/${newId}`) }} />}
      {modal === 'delete' && <DeleteCampaignModal campaign={c} onClose={close} onDone={() => navigate('/marketing')} />}
      {modal === 'add' && <AddRecipientsModal campaign={c} onClose={close} />}
    </>
  )
}
