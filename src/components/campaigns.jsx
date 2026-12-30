import { useState } from 'react'
import { ImagePlus, Send, Trash2 } from 'lucide-react'
import { useStore } from '../store/Store'
import { useT } from '../i18n'
import { Modal, Field, SearchInput, StatusBadge } from './ui'
import { fileToCampaignImage } from '../utils/image'
import { MESSAGE_STATUS, countByStatus } from '../utils/campaigns'

const MAX_CAPTION = 1000

export function CustomerPicker({ customers, selected, onChange }) {
  const t = useT()
  const [q, setQ] = useState('')
  const list = customers.filter((c) => `${c.name} ${c.phone}`.toLowerCase().includes(q.trim().toLowerCase()))
  const chosen = new Set(selected)
  const allOn = list.length > 0 && list.every((c) => chosen.has(c.id))
  const toggle = (id) => onChange(chosen.has(id) ? selected.filter((x) => x !== id) : [...selected, id])
  const toggleAll = () => {
    const ids = new Set(list.map((c) => c.id))
    onChange(allOn ? selected.filter((id) => !ids.has(id)) : [...new Set([...selected, ...ids])])
  }
  return (
    <div className="overflow-hidden rounded-lg border border-slate-200">
      <div className="border-b border-slate-100 p-3"><SearchInput value={q} onChange={setQ} placeholder={t('Search name or number')} /></div>
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-2 text-sm">
        <label className="flex cursor-pointer items-center gap-2.5 font-medium">
          <input type="checkbox" className="h-4 w-4 accent-brand-600" checked={allOn} disabled={!list.length} onChange={toggleAll} />
          {t('Select all')} <span className="font-normal text-slate-400">({list.length})</span>
        </label>
        <span className="text-xs text-slate-500">{t('{count} selected', { count: selected.length })}</span>
      </div>
      <div className="max-h-60 divide-y divide-slate-100 overflow-y-auto">
        {list.length === 0 && <div className="p-6 text-center text-sm text-slate-500">{t('No customers found')}</div>}
        {list.map((c) => (
          <label key={c.id} className="flex cursor-pointer items-center gap-2.5 px-3 py-2 hover:bg-slate-50">
            <input type="checkbox" className="h-4 w-4 accent-brand-600" checked={chosen.has(c.id)} onChange={() => toggle(c.id)} />
            <span className="min-w-0"><span className="block truncate text-sm font-medium text-slate-800">{c.name}</span><span className="ltr block text-xs text-slate-500">{c.phone}</span></span>
          </label>
        ))}
      </div>
    </div>
  )
}

/** Create a campaign, or edit title/caption/image of an existing one (pass `campaign`). */
export function CampaignModal({ campaign, onClose, onSaved }) {
  const { myCustomers, createCampaign, updateCampaign, notify } = useStore()
  const t = useT()
  const [f, setF] = useState({ title: campaign?.title || '', caption: campaign?.caption || '', image: campaign?.image || null })
  const [selected, setSelected] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const hasContent = f.title.trim() && f.caption.trim() && !loading
  const canCreate = hasContent && selected.length > 0

  const pickImage = async (e) => {
    const file = e.target.files[0]
    e.target.value = '' // lets the same file be picked again
    if (!file) return
    setError(''); setLoading(true)
    try { const image = await fileToCampaignImage(file); setF((p) => ({ ...p, image })) }
    catch (err) { setError(err.message) }
    finally { setLoading(false) }
  }
  const data = () => ({ title: f.title.trim(), caption: f.caption.trim(), image: f.image })
  const create = (run) => {
    const id = createCampaign({ ...data(), customerIds: selected }, run)
    notify(run ? t('Sending campaign…') : t('Campaign saved as draft'))
    onSaved?.(id)
  }
  const save = () => { updateCampaign(campaign.id, data()); notify(t('Campaign updated')); onClose() }

  return (
    <Modal open onClose={onClose} title={campaign ? t('Edit campaign') : t('New campaign')} footer={<>
      <button className="btn-secondary" onClick={onClose}>{t('Cancel')}</button>
      {campaign ? <button className="btn-primary" disabled={!hasContent} onClick={save}>{t('Save')}</button> : <>
        <button className="btn-secondary" disabled={!canCreate} onClick={() => create(false)}>{t('Save as draft')}</button>
        <button className="btn-whatsapp" disabled={!canCreate} onClick={() => create(true)}><Send size={15} /> {t('Send now ({count})', { count: selected.length })}</button>
      </>}
    </>}>
      <div className="space-y-4">
        <Field label={t('Campaign title *')}><input className="input" autoFocus maxLength={80} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder={t('e.g. Full body checkup offer')} /></Field>
        {!campaign && <Field label={t('Select customers *')}><CustomerPicker customers={myCustomers} selected={selected} onChange={setSelected} /></Field>}
        <Field label={t('Image')}>
          {f.image ? (
            <div className="relative rounded-lg border border-slate-200 bg-slate-50 p-2">
              <img src={f.image} alt="" className="mx-auto max-h-52 rounded" />
              <button type="button" title={t('Remove image')} aria-label={t('Remove image')} onClick={() => setF({ ...f, image: null })} className="absolute end-2 top-2 rounded-lg bg-white p-1.5 text-rose-600 shadow hover:bg-rose-50"><Trash2 size={15} /></button>
            </div>
          ) : (
            <label className="flex cursor-pointer flex-col items-center gap-1 rounded-lg border border-dashed border-slate-300 px-4 py-6 text-sm text-slate-500 focus-within:border-brand-500 hover:bg-slate-50">
              <ImagePlus size={22} /> {t('Choose an image')}
              <span className="text-xs text-slate-400">{t('JPG or PNG, up to 5 MB')}</span>
              <input type="file" accept="image/jpeg,image/png" className="sr-only" onChange={pickImage} />
            </label>
          )}
          {error && <div className="mt-1 text-xs text-rose-600">{t(error)}</div>}
        </Field>
        <Field label={t('Caption *')}>
          <textarea className="input" rows={5} maxLength={MAX_CAPTION} value={f.caption} onChange={(e) => setF({ ...f, caption: e.target.value })} placeholder={t('The WhatsApp message')} />
          <div className="ltr mt-1 text-end text-xs text-slate-400">{f.caption.length}/{MAX_CAPTION}</div>
        </Field>
      </div>
    </Modal>
  )
}

export function DuplicateModal({ campaign, onClose, onDone }) {
  const { duplicateCampaign, notify } = useStore()
  const t = useT()
  const counts = countByStatus(campaign)
  const usable = Object.keys(MESSAGE_STATUS).filter((s) => counts[s] > 0)
  const [picked, setPicked] = useState(usable)
  const total = picked.reduce((s, k) => s + counts[k], 0)
  const toggle = (s) => setPicked(picked.includes(s) ? picked.filter((x) => x !== s) : [...picked, s])
  return (
    <Modal open size="sm" onClose={onClose} title={t('Duplicate campaign')} footer={<>
      <button className="btn-secondary" onClick={onClose}>{t('Cancel')}</button>
      <button className="btn-primary" disabled={!total} onClick={() => { const id = duplicateCampaign(campaign.id, picked); notify(t('Campaign saved as draft')); onDone(id) }}>{t('Duplicate ({count})', { count: total })}</button>
    </>}>
      <p className="mb-3 text-sm text-slate-500">{t('Choose which recipients to copy. The copy is a draft and everyone starts as Pending.')}</p>
      <div className="space-y-2">
        {Object.keys(MESSAGE_STATUS).map((s) => (
          <label key={s} className={`flex items-center gap-3 rounded-lg border border-slate-200 px-3 py-2.5 text-sm ${counts[s] ? 'cursor-pointer hover:bg-slate-50' : 'opacity-50'}`}>
            <input type="checkbox" className="h-4 w-4 accent-brand-600" disabled={!counts[s]} checked={picked.includes(s)} onChange={() => toggle(s)} />
            <span className="flex-1"><StatusBadge map={MESSAGE_STATUS} status={s} /></span>{counts[s]}
          </label>
        ))}
      </div>
    </Modal>
  )
}

export function DeleteCampaignModal({ campaign, onClose, onDone }) {
  const { deleteCampaign, notify } = useStore()
  const t = useT()
  return (
    <Modal open size="sm" onClose={onClose} title={t('Delete campaign?')} footer={<>
      <button className="btn-secondary" onClick={onClose}>{t('Cancel')}</button>
      <button className="btn-danger" onClick={() => { deleteCampaign(campaign.id); notify(t('Campaign deleted')); onDone() }}>{t('Delete')}</button>
    </>}>
      <p className="text-sm text-slate-600">{t('"{title}" and its delivery history will be removed.', { title: campaign.title })}</p>
    </Modal>
  )
}

export function AddRecipientsModal({ campaign, onClose }) {
  const { myCustomers, addCampaignRecipients } = useStore()
  const t = useT()
  const [selected, setSelected] = useState([])
  const existing = new Set(campaign.recipients.map((r) => r.customerId))
  return (
    <Modal open onClose={onClose} title={t('Add customers')} footer={<>
      <button className="btn-secondary" onClick={onClose}>{t('Cancel')}</button>
      <button className="btn-primary" disabled={!selected.length} onClick={() => { addCampaignRecipients(campaign.id, selected); onClose() }}>{t('Add')}</button>
    </>}>
      <p className="mb-3 text-sm text-slate-500">{t('They start as Pending and get the message on the next Send now.')}</p>
      <CustomerPicker customers={myCustomers.filter((c) => !existing.has(c.id))} selected={selected} onChange={setSelected} />
    </Modal>
  )
}
