import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Download, Pencil, Trash2, FlaskConical } from 'lucide-react'
import { useStore, MAIN_LAB_ID } from '../store/Store'
import { PageHeader, Card, SearchInput, Tabs, Badge, Empty, Modal } from '../components/ui'
import { TestModal } from '../components/shared'
import { CATEGORIES } from '../data/tests'
import { money } from '../utils/helpers'
import { useT } from '../i18n'

export default function Tests() {
  const t = useT()
  const { lab, isMain, db, saveTest, deleteTest, removeImport, notify } = useStore()
  const navigate = useNavigate()
  const [tab, setTab] = useState('own')
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const [editing, setEditing] = useState(null) // null | 'new' | test
  const [importOpen, setImportOpen] = useState(false)

  const own = db.tests.filter((x) => x.labId === lab.id)
  const importedIds = db.imports.filter((i) => i.labId === lab.id).map((i) => i.testId)
  const imported = db.tests.filter((x) => importedIds.includes(x.id))
  const source = tab === 'own' ? own : imported
  const list = source.filter((x) => (!cat || x.category === cat) && `${x.name} ${x.code}`.toLowerCase().includes(q.toLowerCase()))

  return (
    <>
      <PageHeader title={isMain ? t('Test Catalog') : t('My Tests')}
        subtitle={isMain ? t('Master list of tests offered by the main lab. Partner labs import from this catalog.') : t('Tests performed at your lab, plus tests imported from the main lab')}
        actions={<>
          {!isMain && <button className="btn-secondary" onClick={() => setImportOpen(true)}><Download size={16} /> {t('Import from Main Lab')}</button>}
          <button className="btn-primary" onClick={() => setEditing('new')}><Plus size={16} /> {t('Add Test')}</button>
        </>} />
      {!isMain && <Tabs value={tab} onChange={setTab} tabs={[{ value: 'own', label: t('In-house Tests'), count: own.length }, { value: 'imported', label: t('Imported from Main Lab'), count: imported.length }]} />}
      <Card bodyClass="">
        <div className="flex flex-wrap gap-2 border-b border-slate-100 p-4">
          <SearchInput value={q} onChange={setQ} placeholder={t('Search test name or code')} className="w-72" />
          <select className="input w-48" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">{t('All categories')}</option>{CATEGORIES.map((c) => <option key={c} value={c}>{t(c)}</option>)}</select>
        </div>
        {list.length === 0 ? <Empty icon={FlaskConical} title={t('No tests')} text={tab === 'imported' ? t('Import tests you do not perform in-house from the main lab.') : t('Add the tests your lab performs.')} /> : (
          <table className="table">
            <thead><tr><th>{t('Code')}</th><th>{t('Test Name')}</th><th>{t('Category')}</th><th>{t('Sample')}</th><th>{t('TAT')}</th><th>{t('Params')}</th><th>{t('Price')}</th><th>{t('Discount')}</th>{isMain && <th>{t('Imported By')}</th>}<th>{t('Status')}</th><th className="text-end">{t('Actions')}</th></tr></thead>
            <tbody>
              {list.map((test) => (
                <tr key={test.id} className="cursor-pointer" onClick={() => navigate(`/tests/${test.id}`)}>
                  <td className="font-mono text-xs font-semibold text-slate-600">{test.code}</td>
                  <td><div className="font-medium text-slate-800">{test.name}</div>{test.fasting && <div className="text-[11px] text-amber-600">{t('Fasting required')}</div>}</td>
                  <td className="text-slate-500">{t(test.category)}</td>
                  <td className="text-slate-500">{t(test.sampleType)}</td>
                  <td className="text-slate-500">{test.tat}</td>
                  <td>{test.parameters.length}</td>
                  <td className="font-medium">{money(test.price)}</td>
                  <td>{test.discount ? <Badge color="emerald">{test.discount}%</Badge> : <span className="text-slate-400">0%</span>}</td>
                  {isMain && <td>{t('{count} labs', { count: db.imports.filter((i) => i.testId === test.id).length })}</td>}
                  <td><Badge color={test.active ? 'emerald' : 'slate'}>{test.active ? t('Active') : t('Inactive')}</Badge></td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <div className="flex justify-end gap-1">
                      {tab === 'own' ? <>
                        <button className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-brand-600" title={t('Edit')} onClick={() => setEditing(test)}><Pencil size={15} /></button>
                        <button className="btn-secondary btn-sm" onClick={() => { saveTest({ ...test, active: !test.active }); notify(test.active ? t('Test deactivated') : t('Test activated')) }}>{test.active ? t('Deactivate') : t('Activate')}</button>
                        {!isMain && <button className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600" title={t('Delete')} onClick={() => { if (confirm(t('Delete {name}?', { name: test.name }))) { deleteTest(test.id); notify(t('Test deleted')) } }}><Trash2 size={15} /></button>}
                      </> : <button className="btn-secondary btn-sm" onClick={() => { removeImport(test.id); notify(t('Test removed from your list')) }}>{t('Remove')}</button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
      {editing && <TestModal open test={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
      {importOpen && <ImportModal onClose={() => setImportOpen(false)} />}
    </>
  )
}

function ImportModal({ onClose }) {
  const t = useT()
  const { lab, db, importTests, notify } = useStore()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const [sel, setSel] = useState([])
  const importedIds = db.imports.filter((i) => i.labId === lab.id).map((i) => i.testId)
  const ownCodes = db.tests.filter((x) => x.labId === lab.id).map((x) => x.code)
  const catalog = db.tests.filter((x) => x.labId === MAIN_LAB_ID && x.active && !importedIds.includes(x.id))
    .filter((x) => (!cat || x.category === cat) && `${x.name} ${x.code}`.toLowerCase().includes(q.toLowerCase()))
  const toggle = (id) => setSel(sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id])
  const doImport = () => { importTests(sel); notify(t('{count} test(s) imported from main lab', { count: sel.length })); onClose() }
  return (
    <Modal open onClose={onClose} size="lg" title={t('Import Tests from Main Lab')}
      footer={<><span className="me-auto self-center text-sm text-slate-500">{t('{count} selected', { count: sel.length })}</span><button className="btn-secondary" onClick={onClose}>{t('Cancel')}</button><button className="btn-primary" disabled={!sel.length} onClick={doImport}><Download size={15} /> {t('Import Selected')}</button></>}>
      <p className="mb-3 text-sm text-slate-500">{t('Imported tests are performed by the main lab. When you book one, a sample collection request is sent to the main lab for approval.')}</p>
      <div className="mb-3 flex gap-2">
        <SearchInput value={q} onChange={setQ} placeholder={t('Search catalog')} className="flex-1" />
        <select className="input w-44" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">{t('All categories')}</option>{CATEGORIES.map((c) => <option key={c} value={c}>{t(c)}</option>)}</select>
      </div>
      <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
        {catalog.length === 0 && <Empty title={t('Nothing left to import')} />}
        {catalog.map((test) => (
          <label key={test.id} className="flex cursor-pointer items-center gap-3 px-4 py-2.5 hover:bg-slate-50">
            <input type="checkbox" className="h-4 w-4 accent-brand-600" checked={sel.includes(test.id)} onChange={() => toggle(test.id)} />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium">{test.name} {ownCodes.includes(test.code) && <Badge color="amber" className="ms-1">{t('You have this in-house')}</Badge>}</div>
              <div className="text-xs text-slate-400">{test.code} · {t(test.category)} · {t(test.sampleType)} · {t('TAT {tat}', { tat: test.tat })}</div>
            </div>
            <div className="text-sm font-medium">{money(test.price)}</div>
          </label>
        ))}
      </div>
    </Modal>
  )
}
