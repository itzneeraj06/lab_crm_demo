import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2, UserPlus, Home, Building, Info, Check } from 'lucide-react'
import { useStore } from '../store/Store'
import { PageHeader, Card, Field, SearchInput, SourceBadge, Badge, Empty } from '../components/ui'
import { CustomerModal } from '../components/shared'
import { CATEGORIES } from '../data/tests'
import { money } from '../utils/helpers'
import { useT } from '../i18n'

const SLOTS = ['07:00 - 09:00', '09:00 - 11:00', '11:00 - 13:00', '13:00 - 15:00', '15:00 - 17:00', '17:00 - 19:00']
const today = () => new Date().toISOString().slice(0, 10)

export default function NewBooking() {
  const { lab, isMain, db, availableTests, getCustomer, createBooking, notify } = useStore()
  const navigate = useNavigate()
  const t = useT()
  const [params] = useSearchParams()
  const [customerId, setCustomerId] = useState(params.get('customer') || '')
  const [custQ, setCustQ] = useState('')
  const [addCust, setAddCust] = useState(false)
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('')
  const [srcFilter, setSrcFilter] = useState('')
  const [cart, setCart] = useState([])
  const [collectionType, setCollectionType] = useState('lab')
  const [address, setAddress] = useState('')
  const [preferredDate, setPreferredDate] = useState(today())
  const [preferredSlot, setPreferredSlot] = useState(SLOTS[1])
  const [staffId, setStaffId] = useState('')
  const [payStatus, setPayStatus] = useState('paid')
  const [payMethod, setPayMethod] = useState('Cash')
  const [paidAmount, setPaidAmount] = useState('')
  const [notes, setNotes] = useState('')

  const customer = customerId ? getCustomer(customerId) : null
  useEffect(() => { setAddress(customer?.address || '') }, [customerId]) // eslint-disable-line react-hooks/exhaustive-deps
  const myCustomers = db.customers.filter((c) => c.labId === lab.id)
  const custMatches = custQ ? myCustomers.filter((c) => `${c.name} ${c.phone}`.toLowerCase().includes(custQ.toLowerCase())).slice(0, 6) : []

  const tests = useMemo(() => availableTests
    .filter((t) => (!cat || t.category === cat) && (!srcFilter || t.source === srcFilter))
    .filter((t) => `${t.name} ${t.code}`.toLowerCase().includes(q.toLowerCase())), [availableTests, q, cat, srcFilter])

  const inCart = (id) => cart.some((c) => c.testId === id)
  const add = (t) => !inCart(t.id) && setCart([...cart, { testId: t.id, name: t.name, code: t.code, source: t.source, price: t.price, discount: t.discount || 0 }])
  const setDisc = (id, v) => setCart(cart.map((c) => c.testId === id ? { ...c, discount: Math.min(100, Math.max(0, Number(v) || 0)) } : c))

  const gross = cart.reduce((s, c) => s + c.price, 0)
  const net = cart.reduce((s, c) => s + c.price * (1 - c.discount / 100), 0)
  const hasMain = cart.some((c) => c.source === 'main-lab')
  const needsSchedule = hasMain || (isMain && collectionType === 'home')

  const submit = () => {
    if (!customer) return notify(t('Please select a customer'), 'error')
    if (!cart.length) return notify(t('Please add at least one test'), 'error')
    if (collectionType === 'home' && !address.trim()) return notify(t('Please enter collection address'), 'error')
    const paid = payStatus === 'paid' ? Math.round(net) : payStatus === 'partial' ? Number(paidAmount) || 0 : 0
    const id = createBooking(customer.id, cart, {
      collectionType, collectionAddress: collectionType === 'home' ? address : '', preferredDate, preferredSlot, staffId, notes,
      payment: { status: payStatus, method: payStatus === 'pending' ? '' : payMethod, paidAmount: paid },
    })
    notify(hasMain ? t('Booking created & request sent to main lab') : t('Booking created'))
    navigate(`/bookings/${id}`)
  }

  return (
    <>
      <PageHeader title={t('New Test Booking')} back={<Link to="/bookings" className="mb-2 inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700"><ArrowLeft size={13} /> {t('Bookings')}</Link>} />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <div className="space-y-6 xl:col-span-3">
          <Card title={t('1. Customer')}>
            {customer ? (
              <div className="flex items-center justify-between rounded-lg border border-brand-200 bg-brand-50/50 px-4 py-3">
                <div><div className="font-medium">{customer.name}</div><div className="text-sm text-slate-500">{t('{age} yrs', { age: customer.age })} · {t(customer.gender)} · {customer.phone}</div></div>
                <button className="btn-secondary btn-sm" onClick={() => setCustomerId('')}>{t('Change')}</button>
              </div>
            ) : (
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <SearchInput value={custQ} onChange={setCustQ} placeholder={t('Search existing customer by name or mobile')} />
                  {custMatches.length > 0 && (
                    <div className="card absolute z-10 mt-1 w-full overflow-hidden shadow-lg">
                      {custMatches.map((c) => (
                        <button key={c.id} className="block w-full px-4 py-2 text-start text-sm hover:bg-slate-50" onClick={() => { setCustomerId(c.id); setCustQ('') }}>
                          <span className="font-medium">{c.name}</span> <span className="text-slate-400">· {c.phone}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <button className="btn-secondary" onClick={() => setAddCust(true)}><UserPlus size={16} /> {t('New Customer')}</button>
              </div>
            )}
          </Card>

          <Card title={t('2. Select Tests')} bodyClass="">
            <div className="flex flex-wrap gap-2 border-b border-slate-100 p-4">
              <SearchInput value={q} onChange={setQ} placeholder={t('Search test name or code')} className="min-w-52 flex-1" />
              <select className="input w-44" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">{t('All categories')}</option>{CATEGORIES.map((c) => <option key={c} value={c}>{t(c)}</option>)}</select>
              {!isMain && <select className="input w-40" value={srcFilter} onChange={(e) => setSrcFilter(e.target.value)}><option value="">{t('All sources')}</option><option value="in-house">{t('In-house')}</option><option value="main-lab">{t('Main Lab')}</option></select>}
            </div>
            <div className="max-h-[420px] divide-y divide-slate-100 overflow-y-auto">
              {tests.length === 0 && <Empty title={t('No tests match')} text={!isMain ? t('Import more tests from the main lab in My Tests.') : ''} />}
              {tests.map((test) => (
                <div key={test.id} className="flex items-center gap-3 px-4 py-2.5">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2"><span className="truncate text-sm font-medium">{test.name}</span>{!isMain && <SourceBadge source={test.source} />}</div>
                    <div className="text-xs text-slate-400">{test.code} · {t(test.category)} · {t(test.sampleType)} · {t('TAT {tat}', { tat: test.tat })}{test.fasting && ` · ${t('Fasting')}`}</div>
                  </div>
                  <div className="text-end text-sm font-medium">{money(test.price)}{test.discount > 0 && <div className="text-[11px] text-emerald-600">{t('{discount}% off', { discount: test.discount })}</div>}</div>
                  <button disabled={inCart(test.id)} onClick={() => add(test)} className={inCart(test.id) ? 'btn-secondary btn-sm' : 'btn-primary btn-sm'}>{inCart(test.id) ? <><Check size={13} /> {t('Added')}</> : <><Plus size={13} /> {t('Add')}</>}</button>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-6 xl:col-span-2">
          <Card title={t('Selected Tests ({count})', { count: cart.length })} bodyClass="">
            {cart.length === 0 ? <div className="p-6 text-center text-sm text-slate-400">{t('No tests selected')}</div> : (
              <table className="table">
                <thead><tr><th>{t('Test')}</th><th>{t('Price')}</th><th className="w-24">{t('Disc %')}</th><th>{t('Net')}</th><th></th></tr></thead>
                <tbody>{cart.map((c) => (
                  <tr key={c.testId}>
                    <td><div className="text-sm font-medium">{c.name}</div>{!isMain && <SourceBadge source={c.source} />}</td>
                    <td>{money(c.price)}</td>
                    <td><input type="number" min="0" max="100" className="input w-20 py-1" value={c.discount} onChange={(e) => setDisc(c.testId, e.target.value)} /></td>
                    <td className="font-medium">{money(c.price * (1 - c.discount / 100))}</td>
                    <td><button className="text-slate-400 hover:text-rose-600" onClick={() => setCart(cart.filter((x) => x.testId !== c.testId))}><Trash2 size={15} /></button></td>
                  </tr>
                ))}</tbody>
              </table>
            )}
            <div className="space-y-1 border-t border-slate-100 px-5 py-3 text-sm">
              <div className="flex justify-between text-slate-500"><span>{t('Gross')}</span><span>{money(gross)}</span></div>
              <div className="flex justify-between text-emerald-600"><span>{t('Discount')}</span><span>- {money(gross - net)}</span></div>
              <div className="flex justify-between text-base font-semibold"><span>{t('Total Payable')}</span><span>{money(net)}</span></div>
            </div>
          </Card>

          <Card title={t('3. Sample Collection')}>
            <div className="grid grid-cols-2 gap-2">
              {[['lab', 'At Lab', Building], ['home', 'Home Collection', Home]].map(([v, l, Icon]) => (
                <button key={v} onClick={() => setCollectionType(v)} className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium ${collectionType === v ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}><Icon size={16} />{t(l)}</button>
              ))}
            </div>
            {collectionType === 'home' && <Field label={t('Collection Address')} className="mt-3"><textarea className="input" rows={2} value={address} onChange={(e) => setAddress(e.target.value)} /></Field>}
            {needsSchedule && (
              <div className="mt-3 grid grid-cols-2 gap-3">
                <Field label={t('Preferred Date')}><input type="date" className="input" min={today()} value={preferredDate} onChange={(e) => setPreferredDate(e.target.value)} /></Field>
                <Field label={t('Preferred Slot')}><select className="input" value={preferredSlot} onChange={(e) => setPreferredSlot(e.target.value)}>{SLOTS.map((s) => <option key={s}>{s}</option>)}</select></Field>
                {isMain && collectionType === 'home' && (
                  <Field label={t('Assign Staff (optional)')} className="col-span-2"><select className="input" value={staffId} onChange={(e) => setStaffId(e.target.value)}><option value="">{t('Assign later')}</option>{db.staff.filter((s) => s.status === 'active').map((s) => <option key={s.id} value={s.id}>{s.name} · {s.area}</option>)}</select></Field>
                )}
              </div>
            )}
            {hasMain && (
              <div className="mt-3 flex gap-2 rounded-lg bg-violet-50 px-3 py-2.5 text-xs text-violet-800">
                <Info size={15} className="shrink-0" />
                <span>{collectionType === 'home'
                  ? t("{count} test(s) are performed by the main lab. A request will be sent for approval, and their staff will collect the sample from the customer's address.", { count: cart.filter((c) => c.source === 'main-lab').length })
                  : t('{count} test(s) are performed by the main lab. A request will be sent for approval, and their staff will collect the sample at your lab.', { count: cart.filter((c) => c.source === 'main-lab').length })}</span>
              </div>
            )}
          </Card>

          <Card title={t('4. Payment')}>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t('Payment Status')}><select className="input" value={payStatus} onChange={(e) => setPayStatus(e.target.value)}><option value="paid">{t('Paid')}</option><option value="partial">{t('Partially Paid')}</option><option value="pending">{t('Unpaid')}</option></select></Field>
              {payStatus !== 'pending' && <Field label={t('Method')}><select className="input" value={payMethod} onChange={(e) => setPayMethod(e.target.value)}><option value="Cash">{t('Cash')}</option><option value="UPI">{t('UPI')}</option><option value="Card">{t('Card')}</option><option value="Net Banking">{t('Net Banking')}</option></select></Field>}
              {payStatus === 'partial' && <Field label={t('Amount Received')}><input type="number" className="input" value={paidAmount} onChange={(e) => setPaidAmount(e.target.value)} /></Field>}
              <Field label={t('Notes')} className="col-span-2"><input className="input" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={t('Doctor referral, special instructions…')} /></Field>
            </div>
            <button className="btn-primary mt-4 w-full py-2.5" onClick={submit}>{t('Create Booking · {amount}', { amount: money(net) })}</button>
            {hasMain && <div className="mt-2 text-center"><Badge color="violet">{t('Main lab request will be raised')}</Badge></div>}
          </Card>
        </div>
      </div>
      {addCust && <CustomerModal open onClose={() => setAddCust(false)} onSaved={(id) => { setCustomerId(id) }} />}
    </>
  )
}
