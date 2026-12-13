import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Banknote, ClipboardList, FlaskConical, Receipt, Plus, FileClock, Inbox, Wallet, Send, ArrowRight, BarChart3 } from 'lucide-react'
import { useStore } from '../store/Store'
import { useI18n } from '../i18n'
import { PageHeader, Card, StatusBadge, Empty } from '../components/ui'
import { ChartCard, Segmented, TrendChart, RankedBars, Donut, StackedBars, SplitBar, KpiTile, DataTable } from '../components/charts'
import { REQ_STATUS, PAY_STATUS, money, compactMoney, num, fmtDate, fmtShortDate, fmtMonth, fmtLongDate, bookingTotals } from '../utils/helpers'
import { RANGES, windowFor, inWindow, metrics, delta, timeSeries, flatItems, topTests, categoryMix, labRequests, REQ_ORDER } from '../utils/analytics'

export default function Dashboard() {
  const { user, lab, isMain, db, visibleBookings, visibleRequests, getCustomer, getLab, getTest } = useStore()
  const { t } = useI18n()
  const navigate = useNavigate()
  const [range, setRange] = useState(30)
  const [metric, setMetric] = useState('revenue')
  const [rankBy, setRankBy] = useState('count')

  const win = useMemo(() => windowFor(range), [range])
  const cur = useMemo(() => visibleBookings.filter((b) => inWindow(b.createdAt, win.start, win.end)), [visibleBookings, win])
  const prev = useMemo(() => visibleBookings.filter((b) => inWindow(b.createdAt, win.prevStart, win.prevEnd)), [visibleBookings, win])
  const m = useMemo(() => metrics(cur, lab.id, getTest, getCustomer), [cur, lab.id, getTest, getCustomer])
  const pm = useMemo(() => metrics(prev, lab.id, getTest, getCustomer), [prev, lab.id, getTest, getCustomer])
  const series = useMemo(() => timeSeries(cur, lab.id, win), [cur, lab.id, win])
  const items = useMemo(() => flatItems(cur, getTest), [cur, getTest])
  const top = useMemo(() => topTests(items, rankBy), [items, rankBy])
  const mix = useMemo(() => categoryMix(items), [items])
  const labReq = useMemo(() => (isMain ? labRequests(db.requests, db.labs, win) : []), [isMain, db.requests, db.labs, win])

  // Live operational counts (not range-bound)
  const allItems = visibleBookings.flatMap((b) => b.items.map((i) => ({ ...i, booking: b })))
  const pendingResults = allItems.filter((i) => i.performingLabId === lab.id && ['sample-pending', 'sample-collected', 'approved'].includes(i.status)).length
  const pendingReq = visibleRequests.filter((r) => r.status === 'pending')
  const openReq = visibleRequests.filter((r) => ['pending', 'approved', 'collected'].includes(r.status)).length
  const unpaid = visibleBookings.filter((b) => b.labId === lab.id).reduce((s, b) => s + bookingTotals(b).due, 0)
  const unsent = allItems.filter((i) => i.status === 'completed' && !i.reportSentAt && !i.booking.referred).length
  const recent = [...visibleBookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6)

  const xFmt = (k) => (series.bucket === 'month' ? fmtMonth(k) : fmtShortDate(k))
  const tipLabel = (k) => (series.bucket === 'week' ? t('Week of {date}', { date: fmtShortDate(k) }) : series.bucket === 'month' ? fmtMonth(k) : fmtDate(k))
  const METRICS = {
    revenue: { name: t('Revenue'), fmt: money, axis: compactMoney },
    bookings: { name: t('Bookings'), fmt: num },
    tests: { name: t('Tests'), fmt: num },
  }
  const M = METRICS[metric]
  const rangeLabel = t(RANGES.find((r) => r.value === range).label)

  // Partner-lab business mix (counts within the window)
  const ownItems = items.filter((i) => i.status !== 'rejected')
  const ownBookings = cur.filter((b) => b.labId === lab.id)
  const payAmt = (s) => ownBookings.filter((b) => b.payment.status === s).reduce((sum, b) => sum + bookingTotals(b).net, 0)

  return (
    <>
      <PageHeader title={t('Welcome back, {name}', { name: user.name.split(' ')[0] })} subtitle={`${lab.name} · ${fmtLongDate(new Date())}`}
        actions={<>
          <Link to="/analytics" className="btn-secondary"><BarChart3 size={16} /> {t('Analytics & Reports')}</Link>
          <Link to="/bookings/new" className="btn-primary"><Plus size={16} /> {t('New Test Booking')}</Link>
        </>} />

      {/* One filter row scopes every chart below */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm text-slate-500">{t('Showing {range}', { range: rangeLabel.toLowerCase() })} · {fmtDate(win.start)} – {fmtDate(new Date(win.end - 1))}</div>
        <Segmented size="md" value={range} onChange={setRange} options={RANGES.map((r) => ({ value: r.value, label: t(r.label) }))} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiTile label={t('Revenue')} value={money(m.revenue)} change={delta(m.revenue, pm.revenue)} icon={Banknote} />
        <KpiTile label={t('Bookings')} value={num(m.bookings)} change={delta(m.bookings, pm.bookings)} icon={ClipboardList} />
        <KpiTile label={isMain ? t('Tests Performed') : t('Tests Booked')} value={num(m.tests)} change={delta(m.tests, pm.tests)} icon={FlaskConical} />
        <KpiTile label={t('Avg. Order Value')} value={money(m.avgOrder)} change={delta(m.avgOrder, pm.avgOrder)} icon={Receipt} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <ChartCard className="xl:col-span-2" title={t('Performance Trend')} subtitle={t('{metric} per {bucket}', { metric: M.name, bucket: t(series.bucket) })}
          actions={<Segmented value={metric} onChange={setMetric} options={Object.entries(METRICS).map(([k, v]) => ({ value: k, label: v.name }))} />}
          table={<DataTable columns={[{ key: 'key', label: t('Period'), format: tipLabel }, { key: 'revenue', label: t('Revenue'), num: true, format: money }, { key: 'bookings', label: t('Bookings'), num: true }, { key: 'tests', label: t('Tests'), num: true }]} rows={series.rows} />}>
          {cur.length ? <TrendChart data={series.rows} dataKey={metric} name={M.name} xFormatter={xFmt} labelFormatter={tipLabel} valueFormatter={M.fmt} axisFormatter={M.axis} />
            : <Empty icon={BarChart3} title={t('No data in this period')} />}
        </ChartCard>

        <ChartCard title={t('Tests by Category')} subtitle={t('Share of tests booked')}
          table={<DataTable columns={[{ key: 'name', label: t('Category'), format: (v) => t(v) }, { key: 'value', label: t('Tests'), num: true }]} rows={mix} />}>
          {mix.length ? <Donut data={mix} centerLabel={t('Tests')} nameFormatter={(n) => t(n)} /> : <Empty title={t('No data in this period')} />}
        </ChartCard>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <ChartCard title={t('Top Tests')} subtitle={t('Click a bar to open the test')} height={300}
          actions={<Segmented value={rankBy} onChange={setRankBy} options={[{ value: 'count', label: t('Volume') }, { value: 'revenue', label: t('Revenue') }]} />}
          table={<DataTable columns={[{ key: 'name', label: t('Test') }, { key: 'count', label: t('Tests'), num: true }, { key: 'revenue', label: t('Revenue'), num: true, format: money }]} rows={top} />}>
          {top.length ? <RankedBars data={top} dataKey={rankBy} name={rankBy === 'count' ? t('Tests') : t('Revenue')} valueFormatter={rankBy === 'count' ? num : compactMoney} onSelect={(d) => navigate(`/tests/${d.id}`)} />
            : <Empty title={t('No data in this period')} />}
        </ChartCard>

        {isMain ? (
          <ChartCard title={t('Requests from Partner Labs')} subtitle={t('By request status')} height={300}
            table={<DataTable columns={[{ key: 'name', label: t('Lab') }, ...REQ_ORDER.map((s) => ({ key: s, label: t(REQ_STATUS[s].label), num: true })), { key: 'total', label: t('Total'), num: true }]} rows={labReq} />}>
            {labReq.length ? <StackedBars data={labReq} keys={REQ_ORDER} names={Object.fromEntries(REQ_ORDER.map((s) => [s, t(REQ_STATUS[s].label)]))} />
              : <Empty icon={Inbox} title={t('No requests in this period')} />}
          </ChartCard>
        ) : (
          <Card title={t('Business Mix')} bodyClass="space-y-6 p-5">
            <div>
              <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{t('Where tests are performed')}</div>
              <SplitBar parts={[
                { label: t('In-house'), value: ownItems.filter((i) => i.source === 'in-house').length },
                { label: t('Main Lab'), value: ownItems.filter((i) => i.source === 'main-lab').length },
              ]} />
            </div>
            <div>
              <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{t('Sample collection')}</div>
              <SplitBar parts={[
                { label: t('At Lab'), value: ownBookings.filter((b) => b.collectionType !== 'home').length },
                { label: t('Home Collection'), value: ownBookings.filter((b) => b.collectionType === 'home').length },
              ]} />
            </div>
            <div>
              <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{t('Payments')}</div>
              <SplitBar valueFormatter={compactMoney} parts={[
                { label: t('Paid'), value: payAmt('paid') },
                { label: t('Partially Paid'), value: payAmt('partial') },
                { label: t('Unpaid'), value: payAmt('pending') },
              ]} />
            </div>
          </Card>
        )}
      </div>

      {/* Live operations — always current, independent of the range filter */}
      <h2 className="mb-3 mt-8 text-sm font-semibold uppercase tracking-wide text-slate-500">{t('Right now')}</h2>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <OpTile to="/bookings" icon={FileClock} label={t('Pending Results')} value={pendingResults} />
        <OpTile to="/requests" icon={Inbox} label={isMain ? t('Requests awaiting approval') : t('Open main lab requests')} value={isMain ? pendingReq.length : openReq} />
        <OpTile to="/billing" icon={Wallet} label={t('Outstanding payments')} value={money(unpaid)} />
        <OpTile to="/reports" icon={Send} label={t('Reports not sent')} value={unsent} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card title={t('Recent Bookings')} className="xl:col-span-2" bodyClass="overflow-x-auto" actions={<Link to="/bookings" className="text-xs font-medium text-brand-600 hover:underline">{t('View all')}</Link>}>
          <table className="table">
            <thead><tr><th>{t('Booking')}</th><th>{t('Customer')}</th><th>{t('Tests')}</th><th>{t('Amount')}</th><th>{t('Payment')}</th><th>{t('Date')}</th></tr></thead>
            <tbody>
              {recent.map((b) => (
                <tr key={b.id} className="cursor-pointer" onClick={() => navigate(`/bookings/${b.id}`)}>
                  <td><span className="font-medium text-brand-600">{b.id}</span>{b.referred && <div className="text-[11px] text-violet-600">{getLab(b.labId).name}</div>}</td>
                  <td>{getCustomer(b.customerId).name}</td>
                  <td className="max-w-56 truncate text-slate-500">{b.items.map((i) => getTest(i.testId).code).join(', ')}</td>
                  <td>{b.referred ? '—' : money(bookingTotals(b).net)}</td>
                  <td>{b.referred ? '—' : <StatusBadge map={PAY_STATUS} status={b.payment.status} />}</td>
                  <td className="whitespace-nowrap text-slate-500">{fmtDate(b.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <Card title={isMain ? t('Requests Awaiting Approval') : t('My Requests to Main Lab')} bodyClass="divide-y divide-slate-100" actions={<Link to="/requests" className="text-xs font-medium text-brand-600 hover:underline">{t('View all')}</Link>}>
          {(isMain ? pendingReq : [...visibleRequests].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6)).map((r) => (
            <Link key={r.id} to={`/requests/${r.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50">
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium text-slate-800">{r.id} · {getCustomer(r.customerId).name}</div>
                <div className="truncate text-xs text-slate-500">{isMain ? getLab(r.fromLabId).name : t('{count} test(s)', { count: r.itemIds.length })} · {r.collectionType === 'home' ? t('Home Collection') : t('At Lab')} · {fmtDate(r.preferredDate)}</div>
              </div>
              <StatusBadge map={REQ_STATUS} status={r.status} />
            </Link>
          ))}
          {(isMain ? pendingReq : visibleRequests).length === 0 && <Empty icon={Inbox} title={t('No requests')} text={isMain ? t('All partner lab requests are handled.') : t('Requests for main lab tests appear here.')} />}
        </Card>
      </div>
    </>
  )
}

function OpTile({ to, icon: Icon, label, value }) {
  return (
    <Link to={to} className="card group flex items-center gap-3 p-4 transition hover:border-brand-300 hover:shadow">
      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-600 group-hover:bg-brand-50 group-hover:text-brand-600"><Icon size={18} /></span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-xs text-slate-500">{label}</div>
        <div className="text-lg font-semibold text-slate-900">{value}</div>
      </div>
      <ArrowRight size={16} className="text-slate-300 group-hover:text-brand-500" />
    </Link>
  )
}
