import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Banknote, Wallet, Receipt, BadgePercent, ClipboardList, FlaskConical, Users, Activity, Download, ArrowUpDown, BarChart3 } from 'lucide-react'
import { useStore } from '../store/Store'
import { useI18n } from '../i18n'
import { PageHeader, Card, Empty, Field } from '../components/ui'
import { ChartCard, Segmented, TrendChart, RankedBars, SplitBar, KpiTile, DataTable } from '../components/charts'
import { money, compactMoney, num, fmtDate, fmtShortDate, fmtMonth, bookingTotals, netPrice, flagFor, isoDayInput } from '../utils/helpers'
import { windowFor, customWindow, inWindow, metrics, delta, timeSeries, flatItems, countBy, downloadCsv, isoDay } from '../utils/analytics'

const PRESETS = [
  { value: '7', label: 'Last 7 days' }, { value: '30', label: 'Last 30 days' }, { value: '90', label: 'Last 90 days' },
  { value: '180', label: 'Last 6 months' }, { value: '365', label: 'Last 12 months' }, { value: 'custom', label: 'Custom range' },
]

export default function Analytics() {
  const { lab, isMain, db, visibleBookings, getTest, getCustomer, getLab, getStaff } = useStore()
  const { t } = useI18n()
  const navigate = useNavigate()
  const [preset, setPreset] = useState('90')
  const [from, setFrom] = useState(isoDayInput(-29))
  const [to, setTo] = useState(isoDayInput(0))
  const [scope, setScope] = useState('all')
  const [metric, setMetric] = useState('revenue')
  const [sort, setSort] = useState({ key: 'count', dir: -1 })

  const win = useMemo(() => (preset === 'custom' ? customWindow(from, to) : windowFor(Number(preset))), [preset, from, to])
  const scoped = useMemo(() => visibleBookings.filter((b) => scope === 'all' || (scope === 'direct' ? b.labId === lab.id : b.labId === scope)), [visibleBookings, scope, lab.id])
  const cur = useMemo(() => scoped.filter((b) => inWindow(b.createdAt, win.start, win.end)), [scoped, win])
  const prev = useMemo(() => scoped.filter((b) => inWindow(b.createdAt, win.prevStart, win.prevEnd)), [scoped, win])
  const m = useMemo(() => metrics(cur, lab.id, getTest, getCustomer), [cur, lab.id, getTest, getCustomer])
  const pm = useMemo(() => metrics(prev, lab.id, getTest, getCustomer), [prev, lab.id, getTest, getCustomer])
  const series = useMemo(() => timeSeries(cur, lab.id, win), [cur, lab.id, win])
  const items = useMemo(() => flatItems(cur, getTest).filter((i) => i.status !== 'rejected'), [cur, getTest])

  // Test-wise summary
  const testRows = useMemo(() => {
    const map = new Map()
    items.forEach((i) => {
      const r = map.get(i.testId) || { id: i.testId, name: i.test.name, code: i.test.code, category: i.test.category, count: 0, gross: 0, net: 0, done: 0, abnormal: 0 }
      r.count += 1
      if (i.booking.labId === lab.id) { r.gross += i.price; r.net += netPrice(i) }
      if (i.status === 'completed') {
        r.done += 1
        const g = getCustomer(i.booking.customerId).gender
        if (i.test.parameters.some((p) => flagFor(p, i.result?.values?.[p.name], g))) r.abnormal += 1
      }
      map.set(i.testId, r)
    })
    return [...map.values()].map((r) => ({ ...r, discount: r.gross - r.net, abnormalPct: r.done ? Math.round((r.abnormal / r.done) * 100) : 0 }))
  }, [items, lab.id, getCustomer])
  const sortedTests = [...testRows].sort((a, b) => (a[sort.key] > b[sort.key] ? 1 : a[sort.key] < b[sort.key] ? -1 : 0) * sort.dir)

  const byCategory = useMemo(() => {
    const c = {}
    items.forEach((i) => { c[i.test.category] = (c[i.test.category] || 0) + (metric === 'revenue' ? (i.booking.labId === lab.id ? netPrice(i) : 0) : 1) })
    return Object.entries(c).map(([name, value]) => ({ name: t(name), value: Math.round(value) })).sort((a, b) => b.value - a.value)
  }, [items, metric, lab.id, t])

  const topCustomers = useMemo(() => {
    const c = {}
    cur.filter((b) => !b.referred).forEach((b) => {
      const r = c[b.customerId] || { id: b.customerId, name: getCustomer(b.customerId).name, phone: getCustomer(b.customerId).phone, bookings: 0, spend: 0 }
      r.bookings += 1; r.spend += bookingTotals(b).net; c[b.customerId] = r
    })
    return Object.values(c).sort((a, b) => b.spend - a.spend).slice(0, 8)
  }, [cur, getCustomer])

  // Main lab: partner lab summary + staff collections
  const labRows = useMemo(() => {
    if (!isMain) return []
    return db.labs.filter((l) => l.type === 'partner').map((l) => {
      const rs = db.requests.filter((r) => r.fromLabId === l.id && inWindow(r.createdAt, win.start, win.end))
      const tat = rs.filter((r) => r.status === 'completed').map((r) => {
        const done = r.history.find((h) => h.status === 'completed')
        return done ? (new Date(done.at) - new Date(r.createdAt)) / 3600000 : null
      }).filter((x) => x !== null)
      const tests = rs.reduce((s, r) => s + r.itemIds.length, 0)
      return { id: l.id, name: l.name, requests: rs.length, tests, completed: rs.filter((r) => r.status === 'completed').length, rejected: rs.filter((r) => r.status === 'rejected').length, tat: tat.length ? Math.round(tat.reduce((a, b) => a + b, 0) / tat.length) : null }
    }).filter((r) => r.requests).sort((a, b) => b.tests - a.tests)
  }, [isMain, db.labs, db.requests, win])

  const staffRows = useMemo(() => {
    if (!isMain) return []
    const counts = countBy(db.requests.filter((r) => r.staffId && ['collected', 'completed'].includes(r.status) && inWindow(r.createdAt, win.start, win.end)), (r) => r.staffId)
    db.bookings.filter((b) => b.labId === lab.id && b.staffId && inWindow(b.createdAt, win.start, win.end)).forEach((b) => { counts[b.staffId] = (counts[b.staffId] || 0) + 1 })
    return Object.entries(counts).map(([id, count]) => ({ id, name: getStaff(id)?.name || id, count })).sort((a, b) => b.count - a.count)
  }, [isMain, db.requests, db.bookings, lab.id, win, getStaff])

  const own = cur.filter((b) => b.labId === lab.id)
  const payAmt = (s) => own.filter((b) => b.payment.status === s).reduce((sum, b) => sum + bookingTotals(b).net, 0)
  const xFmt = (k) => (series.bucket === 'month' ? fmtMonth(k) : fmtShortDate(k))
  const tipLabel = (k) => (series.bucket === 'week' ? t('Week of {date}', { date: fmtShortDate(k) }) : series.bucket === 'month' ? fmtMonth(k) : fmtDate(k))
  const periodTag = `${isoDay(win.start)}_${isoDay(new Date(win.end - 1))}`

  const exportTests = () => downloadCsv(`test-summary_${periodTag}.csv`,
    [t('Code'), t('Test'), t('Category'), t('Tests'), t('Gross'), t('Discount'), t('Net'), t('Reports'), t('Abnormal %')],
    sortedTests.map((r) => [r.code, r.name, t(r.category), r.count, Math.round(r.gross), Math.round(r.discount), Math.round(r.net), r.done, r.abnormalPct]))
  const exportBookings = () => downloadCsv(`bookings_${periodTag}.csv`,
    [t('Booking'), t('Date'), t('Customer'), t('Mobile'), t('Tests'), t('Gross'), t('Discount'), t('Net'), t('Paid'), t('Due'), t('Payment')],
    cur.map((b) => { const tt = bookingTotals(b); const c = getCustomer(b.customerId); return [b.id, isoDay(b.createdAt), c.name, c.phone, b.items.map((i) => getTest(i.testId).code).join(' + '), Math.round(tt.gross), Math.round(tt.discount), Math.round(tt.net), b.payment.paidAmount, Math.round(tt.due), b.payment.status] }))

  const SortTh = ({ k, children, numeric }) => (
    <th className={numeric ? 'text-end' : ''}>
      <button className="inline-flex items-center gap-1 uppercase hover:text-slate-800" onClick={() => setSort({ key: k, dir: sort.key === k ? -sort.dir : -1 })}>
        {children}<ArrowUpDown size={11} className={sort.key === k ? 'text-brand-600' : 'text-slate-300'} />
      </button>
    </th>
  )

  return (
    <>
      <PageHeader title={t('Analytics & Reports')} subtitle={t('Business performance of {lab}', { lab: lab.name })}
        actions={<>
          <button className="btn-secondary" onClick={exportBookings}><Download size={15} /> {t('Export Bookings (CSV)')}</button>
          <button className="btn-primary" onClick={exportTests}><Download size={15} /> {t('Export Test Summary (CSV)')}</button>
        </>} />

      {/* Filter row — scopes everything on the page */}
      <div className="card mb-6 flex flex-wrap items-end gap-3 p-4">
        <Field label={t('Period')}>
          <select className="input w-48" value={preset} onChange={(e) => setPreset(e.target.value)}>{PRESETS.map((p) => <option key={p.value} value={p.value}>{t(p.label)}</option>)}</select>
        </Field>
        {preset === 'custom' && <>
          <Field label={t('From')}><input type="date" className="input" value={from} max={to} onChange={(e) => setFrom(e.target.value)} /></Field>
          <Field label={t('To')}><input type="date" className="input" value={to} min={from} onChange={(e) => setTo(e.target.value)} /></Field>
        </>}
        {isMain && (
          <Field label={t('Source')}>
            <select className="input w-64" value={scope} onChange={(e) => setScope(e.target.value)}>
              <option value="all">{t('All (direct + partner labs)')}</option>
              <option value="direct">{t('Direct customers only')}</option>
              {db.labs.filter((l) => l.type === 'partner').map((l) => <option key={l.id} value={l.id}>{t('Referred by {lab}', { lab: l.name })}</option>)}
            </select>
          </Field>
        )}
        <div className="ms-auto self-center text-sm text-slate-500">{fmtDate(win.start)} – {fmtDate(new Date(win.end - 1))}</div>
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <KpiTile label={t('Revenue')} value={money(m.revenue)} change={delta(m.revenue, pm.revenue)} icon={Banknote} />
        <KpiTile label={t('Collected')} value={money(m.collected)} change={delta(m.collected, pm.collected)} icon={Wallet} />
        <KpiTile label={t('Outstanding')} value={money(m.outstanding)} change={delta(m.outstanding, pm.outstanding)} invert icon={Receipt} />
        <KpiTile label={t('Discount Given')} value={money(m.discount)} change={delta(m.discount, pm.discount)} invert icon={BadgePercent} />
        <KpiTile label={t('Bookings')} value={num(m.bookings)} change={delta(m.bookings, pm.bookings)} icon={ClipboardList} />
        <KpiTile label={t('Tests')} value={num(m.tests)} change={delta(m.tests, pm.tests)} icon={FlaskConical} />
        <KpiTile label={t('Customers')} value={num(m.customers)} change={delta(m.customers, pm.customers)} icon={Users} />
        <KpiTile label={t('Abnormal Results')} value={`${Math.round(m.abnormalRate)}%`} hint={t('of {count} reports', { count: num(m.reports) })} icon={Activity} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <ChartCard className="xl:col-span-2" title={t('Trend')} subtitle={t('{metric} per {bucket}', { metric: metric === 'revenue' ? t('Revenue') : metric === 'bookings' ? t('Bookings') : t('Tests'), bucket: t(series.bucket) })}
          actions={<Segmented value={metric} onChange={setMetric} options={[{ value: 'revenue', label: t('Revenue') }, { value: 'bookings', label: t('Bookings') }, { value: 'tests', label: t('Tests') }]} />}
          table={<DataTable columns={[{ key: 'key', label: t('Period'), format: tipLabel }, { key: 'revenue', label: t('Revenue'), num: true, format: money }, { key: 'bookings', label: t('Bookings'), num: true }, { key: 'tests', label: t('Tests'), num: true }]} rows={series.rows} />}>
          {cur.length ? <TrendChart data={series.rows} dataKey={metric} name={metric === 'revenue' ? t('Revenue') : metric === 'bookings' ? t('Bookings') : t('Tests')} xFormatter={xFmt} labelFormatter={tipLabel} valueFormatter={metric === 'revenue' ? money : num} axisFormatter={metric === 'revenue' ? compactMoney : num} />
            : <Empty icon={BarChart3} title={t('No data in this period')} />}
        </ChartCard>

        <Card title={t('Business Mix')} bodyClass="space-y-6 p-5">
          <div>
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{t('Payments')}</div>
            <SplitBar valueFormatter={compactMoney} parts={[{ label: t('Paid'), value: payAmt('paid') }, { label: t('Partially Paid'), value: payAmt('partial') }, { label: t('Unpaid'), value: payAmt('pending') }]} />
          </div>
          <div>
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{t('Sample collection')}</div>
            <SplitBar parts={[{ label: t('At Lab'), value: cur.filter((b) => b.collectionType !== 'home').length }, { label: t('Home Collection'), value: cur.filter((b) => b.collectionType === 'home').length }]} />
          </div>
          {!isMain && <div>
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{t('Where tests are performed')}</div>
            <SplitBar parts={[{ label: t('In-house'), value: items.filter((i) => i.source === 'in-house').length }, { label: t('Main Lab'), value: items.filter((i) => i.source === 'main-lab').length }]} />
          </div>}
          {isMain && <div>
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{t('Test source')}</div>
            <SplitBar parts={[{ label: t('Direct customers'), value: items.filter((i) => i.booking.labId === lab.id).length }, { label: t('Partner labs'), value: items.filter((i) => i.booking.labId !== lab.id).length }]} />
          </div>}
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <ChartCard title={metric === 'revenue' ? t('Revenue by Category') : t('Tests by Category')} height={Math.max(220, byCategory.length * 30)}
          table={<DataTable columns={[{ key: 'name', label: t('Category') }, { key: 'value', label: metric === 'revenue' ? t('Revenue') : t('Tests'), num: true, format: metric === 'revenue' ? money : num }]} rows={byCategory} />}>
          {byCategory.length ? <RankedBars data={byCategory} dataKey="value" name={metric === 'revenue' ? t('Revenue') : t('Tests')} valueFormatter={metric === 'revenue' ? compactMoney : num} /> : <Empty title={t('No data in this period')} />}
        </ChartCard>

        {isMain ? (
          <ChartCard title={t('Sample Collections by Staff')} subtitle={t('Pickups for partner requests and home collections')} height={Math.max(220, staffRows.length * 40)}
            table={<DataTable columns={[{ key: 'name', label: t('Staff') }, { key: 'count', label: t('Collections'), num: true }]} rows={staffRows} />}>
            {staffRows.length ? <RankedBars data={staffRows} dataKey="count" name={t('Collections')} /> : <Empty title={t('No data in this period')} />}
          </ChartCard>
        ) : (
          <Card title={t('Top Customers')} bodyClass="overflow-x-auto">
            {topCustomers.length ? <DataTable columns={[{ key: 'name', label: t('Customer') }, { key: 'phone', label: t('Mobile') }, { key: 'bookings', label: t('Bookings'), num: true }, { key: 'spend', label: t('Total billed'), num: true, format: money }]} rows={topCustomers} />
              : <Empty title={t('No data in this period')} />}
          </Card>
        )}
      </div>

      {isMain && (
        <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
          <Card title={t('Partner Lab Performance')} bodyClass="overflow-x-auto">
            {labRows.length ? (
              <table className="table">
                <thead><tr><th>{t('Lab')}</th><th className="text-end">{t('Requests')}</th><th className="text-end">{t('Tests')}</th><th className="text-end">{t('Completed')}</th><th className="text-end">{t('Rejected')}</th><th className="text-end">{t('Avg. turnaround')}</th></tr></thead>
                <tbody>{labRows.map((r) => (
                  <tr key={r.id} className="cursor-pointer" onClick={() => navigate(`/labs/${r.id}`)}>
                    <td className="font-medium">{getLab(r.id).name}</td>
                    <td className="text-end tabular-nums">{r.requests}</td><td className="text-end tabular-nums">{r.tests}</td>
                    <td className="text-end tabular-nums">{r.completed}</td><td className="text-end tabular-nums">{r.rejected}</td>
                    <td className="text-end tabular-nums">{r.tat === null ? '—' : t('{hours} h', { hours: r.tat })}</td>
                  </tr>
                ))}</tbody>
              </table>
            ) : <Empty title={t('No requests in this period')} />}
          </Card>
          <Card title={t('Top Customers')} bodyClass="overflow-x-auto">
            {topCustomers.length ? <DataTable columns={[{ key: 'name', label: t('Customer') }, { key: 'phone', label: t('Mobile') }, { key: 'bookings', label: t('Bookings'), num: true }, { key: 'spend', label: t('Total billed'), num: true, format: money }]} rows={topCustomers} />
              : <Empty title={t('No data in this period')} />}
          </Card>
        </div>
      )}

      <Card title={t('Test-wise Summary')} className="mt-6" bodyClass="overflow-x-auto"
        actions={<button className="btn-secondary btn-sm" onClick={exportTests}><Download size={13} /> CSV</button>}>
        {sortedTests.length ? (
          <table className="table">
            <thead><tr>
              <SortTh k="name">{t('Test')}</SortTh><SortTh k="category">{t('Category')}</SortTh><SortTh k="count" numeric>{t('Tests')}</SortTh>
              <SortTh k="gross" numeric>{t('Gross')}</SortTh><SortTh k="discount" numeric>{t('Discount')}</SortTh><SortTh k="net" numeric>{t('Net')}</SortTh>
              <SortTh k="abnormalPct" numeric>{t('Abnormal %')}</SortTh>
            </tr></thead>
            <tbody>{sortedTests.map((r) => (
              <tr key={r.id} className="cursor-pointer" onClick={() => navigate(`/tests/${r.id}`)}>
                <td><div className="font-medium">{r.name}</div><div className="font-mono text-xs text-slate-400">{r.code}</div></td>
                <td className="text-slate-500">{t(r.category)}</td>
                <td className="text-end tabular-nums">{num(r.count)}</td>
                <td className="text-end tabular-nums">{money(r.gross)}</td>
                <td className="text-end tabular-nums text-emerald-700">{r.discount ? `- ${money(r.discount)}` : '—'}</td>
                <td className="text-end font-medium tabular-nums">{money(r.net)}</td>
                <td className="text-end tabular-nums">
                  <div className="flex items-center justify-end gap-2">
                    <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-[#dc3c3d]" style={{ width: `${r.abnormalPct}%` }} /></div>
                    <span className="w-9">{r.abnormalPct}%</span>
                  </div>
                </td>
              </tr>
            ))}</tbody>
          </table>
        ) : <Empty title={t('No data in this period')} />}
      </Card>
    </>
  )
}
