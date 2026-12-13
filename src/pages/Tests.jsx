import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Download, Pencil, Trash2, FlaskConical } from 'lucide-react'
import { useStore, MAIN_LAB_ID } from '../store/Store'
import { PageHeader, Card, SearchInput, Tabs, Badge, Empty, Modal } from '../components/ui'
import { TestModal } from '../components/shared'
import { CATEGORIES } from '../data/tests'
import { money } from '../utils/helpers'

export default function Tests() {
  const { lab, isMain, db, saveTest, deleteTest, removeImport, notify } = useStore()
  const navigate = useNavigate()
  const [tab, setTab] = useState('own')
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const [editing, setEditing] = useState(null) // null | 'new' | test
  const [importOpen, setImportOpen] = useState(false)

  const own = db.tests.filter((t) => t.labId === lab.id)
  const importedIds = db.imports.filter((i) => i.labId === lab.id).map((i) => i.testId)
  const imported = db.tests.filter((t) => importedIds.includes(t.id))
  const source = tab === 'own' ? own : imported
  const list = source.filter((t) => (!cat || t.category === cat) && `${t.name} ${t.code}`.toLowerCase().includes(q.toLowerCase()))

  return (
    <>
      <PageHeader title={isMain ? 'Test Catalog' : 'My Tests'}
        subtitle={isMain ? 'Master list of tests offered by the main lab. Partner labs import from this catalog.' : 'Tests performed at your lab, plus tests imported from the main lab'}
        actions={<>
          {!isMain && <button className="btn-secondary" onClick={() => setImportOpen(true)}><Download size={16} /> Import from Main Lab</button>}
          <button className="btn-primary" onClick={() => setEditing('new')}><Plus size={16} /> Add Test</button>
        </>} />
      {!isMain && <Tabs value={tab} onChange={setTab} tabs={[{ value: 'own', label: 'In-house Tests', count: own.length }, { value: 'imported', label: 'Imported from Main Lab', count: imported.length }]} />}
      <Card bodyClass="">
        <div className="flex flex-wrap gap-2 border-b border-slate-100 p-4">
          <SearchInput value={q} onChange={setQ} placeholder="Search test name or code" className="w-72" />
          <select className="input w-48" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        </div>
        {list.length === 0 ? <Empty icon={FlaskConical} title="No tests" text={tab === 'imported' ? 'Import tests you do not perform in-house from the main lab.' : 'Add the tests your lab performs.'} /> : (
          <table className="table">
            <thead><tr><th>Code</th><th>Test Name</th><th>Category</th><th>Sample</th><th>TAT</th><th>Params</th><th>Price</th><th>Discount</th>{isMain && <th>Imported By</th>}<th>Status</th><th className="text-right">Actions</th></tr></thead>
            <tbody>
              {list.map((t) => (
                <tr key={t.id} className="cursor-pointer" onClick={() => navigate(`/tests/${t.id}`)}>
                  <td className="font-mono text-xs font-semibold text-slate-600">{t.code}</td>
                  <td><div className="font-medium text-slate-800">{t.name}</div>{t.fasting && <div className="text-[11px] text-amber-600">Fasting required</div>}</td>
                  <td className="text-slate-500">{t.category}</td>
                  <td className="text-slate-500">{t.sampleType}</td>
                  <td className="text-slate-500">{t.tat}</td>
                  <td>{t.parameters.length}</td>
                  <td className="font-medium">{money(t.price)}</td>
                  <td>{t.discount ? <Badge color="emerald">{t.discount}%</Badge> : <span className="text-slate-400">0%</span>}</td>
                  {isMain && <td>{db.imports.filter((i) => i.testId === t.id).length} labs</td>}
                  <td><Badge color={t.active ? 'emerald' : 'slate'}>{t.active ? 'Active' : 'Inactive'}</Badge></td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <div className="flex justify-end gap-1">
                      {tab === 'own' ? <>
                        <button className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-brand-600" title="Edit" onClick={() => setEditing(t)}><Pencil size={15} /></button>
                        <button className="btn-secondary btn-sm" onClick={() => { saveTest({ ...t, active: !t.active }); notify(t.active ? 'Test deactivated' : 'Test activated') }}>{t.active ? 'Deactivate' : 'Activate'}</button>
                        {!isMain && <button className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600" title="Delete" onClick={() => { if (confirm(`Delete ${t.name}?`)) { deleteTest(t.id); notify('Test deleted') } }}><Trash2 size={15} /></button>}
                      </> : <button className="btn-secondary btn-sm" onClick={() => { removeImport(t.id); notify('Test removed from your list') }}>Remove</button>}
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
  const { lab, db, importTests, notify } = useStore()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const [sel, setSel] = useState([])
  const importedIds = db.imports.filter((i) => i.labId === lab.id).map((i) => i.testId)
  const ownCodes = db.tests.filter((t) => t.labId === lab.id).map((t) => t.code)
  const catalog = db.tests.filter((t) => t.labId === MAIN_LAB_ID && t.active && !importedIds.includes(t.id))
    .filter((t) => (!cat || t.category === cat) && `${t.name} ${t.code}`.toLowerCase().includes(q.toLowerCase()))
  const toggle = (id) => setSel(sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id])
  const doImport = () => { importTests(sel); notify(`${sel.length} test(s) imported from main lab`); onClose() }
  return (
    <Modal open onClose={onClose} size="lg" title="Import Tests from Main Lab"
      footer={<><span className="mr-auto self-center text-sm text-slate-500">{sel.length} selected</span><button className="btn-secondary" onClick={onClose}>Cancel</button><button className="btn-primary" disabled={!sel.length} onClick={doImport}><Download size={15} /> Import Selected</button></>}>
      <p className="mb-3 text-sm text-slate-500">Imported tests are performed by the main lab. When you book one, a sample collection request is sent to the main lab for approval.</p>
      <div className="mb-3 flex gap-2">
        <SearchInput value={q} onChange={setQ} placeholder="Search catalog" className="flex-1" />
        <select className="input w-44" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
      </div>
      <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
        {catalog.length === 0 && <Empty title="Nothing left to import" />}
        {catalog.map((t) => (
          <label key={t.id} className="flex cursor-pointer items-center gap-3 px-4 py-2.5 hover:bg-slate-50">
            <input type="checkbox" className="h-4 w-4 accent-brand-600" checked={sel.includes(t.id)} onChange={() => toggle(t.id)} />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium">{t.name} {ownCodes.includes(t.code) && <Badge color="amber" className="ml-1">You have this in-house</Badge>}</div>
              <div className="text-xs text-slate-400">{t.code} · {t.category} · {t.sampleType} · TAT {t.tat}</div>
            </div>
            <div className="text-sm font-medium">{money(t.price)}</div>
          </label>
        ))}
      </div>
    </Modal>
  )
}
