import { useState } from 'react'
import { ResponsiveContainer, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, LabelList } from 'recharts'
import { BarChart3, Table2, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { useI18n } from '../i18n'
import { SERIES, INK } from '../utils/analytics'
import { num } from '../utils/helpers'

const axisTick = { fill: INK.secondary, fontSize: 11 }

/* ---------- Card with Chart / Table toggle (every chart has a table twin) ---------- */
export function ChartCard({ title, subtitle, actions, table, children, className = '', height = 280 }) {
  const { t } = useI18n()
  const [view, setView] = useState('chart')
  return (
    <div className={`card flex flex-col ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-2 px-5 pt-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
          {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2">
          {actions}
          {table && (
            <div className="flex rounded-lg border border-slate-200 p-0.5" role="group" aria-label={t('View')}>
              {[['chart', BarChart3, t('Chart')], ['table', Table2, t('Table')]].map(([v, Icon, label]) => (
                <button key={v} onClick={() => setView(v)} title={label} aria-pressed={view === v}
                  className={`rounded-md p-1.5 ${view === v ? 'bg-slate-100 text-slate-800' : 'text-slate-400 hover:text-slate-600'}`}><Icon size={14} /></button>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="flex-1 px-3 pb-4 pt-3">
        {view === 'chart' || !table ? <div style={{ height }}>{children}</div> : <div className="max-h-[320px] overflow-auto px-2">{table}</div>}
      </div>
    </div>
  )
}

/* Small segmented control used for metric toggles and range filters */
export function Segmented({ options, value, onChange, size = 'sm' }) {
  return (
    <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5" role="group">
      {options.map((o) => (
        <button key={o.value} onClick={() => onChange(o.value)} aria-pressed={value === o.value}
          className={`rounded-md font-medium transition ${size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-sm'} ${value === o.value ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

/* Tooltip shell */
function Tip({ active, payload, label, labelFormatter, valueFormatter, names }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg">
      {label !== undefined && <div className="mb-1 font-semibold text-slate-800">{labelFormatter ? labelFormatter(label) : label}</div>}
      {payload.map((p) => (
        <div key={p.dataKey ?? p.name} className="flex items-center gap-2 text-slate-600">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: p.color || p.payload?.fill }} />
          <span>{names?.[p.dataKey] ?? p.name}</span>
          <span className="ms-auto ps-3 font-semibold tabular-nums text-slate-900">{valueFormatter ? valueFormatter(p.value) : num(p.value)}</span>
        </div>
      ))}
    </div>
  )
}

/* ---------- Single-series trend (area) with crosshair tooltip ---------- */
export function TrendChart({ data, dataKey, name, xFormatter, labelFormatter, valueFormatter, axisFormatter }) {
  const { isRtl } = useI18n()
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
        <defs>
          <linearGradient id={`grad-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={SERIES[0]} stopOpacity={0.22} />
            <stop offset="100%" stopColor={SERIES[0]} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={INK.grid} vertical={false} />
        <XAxis dataKey="key" tickFormatter={xFormatter} tick={axisTick} axisLine={{ stroke: INK.axis }} tickLine={false} minTickGap={24} reversed={isRtl} />
        <YAxis tickFormatter={axisFormatter || num} tick={axisTick} axisLine={false} tickLine={false} width={64} orientation={isRtl ? 'right' : 'left'} />
        <Tooltip cursor={{ stroke: INK.axis, strokeWidth: 1 }} content={<Tip labelFormatter={labelFormatter} valueFormatter={valueFormatter} names={{ [dataKey]: name }} />} />
        <Area type="monotone" dataKey={dataKey} name={name} stroke={SERIES[0]} strokeWidth={2} fill={`url(#grad-${dataKey})`}
          activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2 }} dot={false} isAnimationActive animationDuration={500} />
      </AreaChart>
    </ResponsiveContainer>
  )
}

/* ---------- Ranked horizontal bars (one series → one colour) ---------- */
export function RankedBars({ data, dataKey, labelKey = 'name', name, valueFormatter, onSelect }) {
  const { isRtl } = useI18n()
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: isRtl ? 4 : 56, left: isRtl ? 56 : 4, bottom: 0 }} barCategoryGap={6}>
        <XAxis type="number" hide reversed={isRtl} />
        <YAxis type="category" dataKey={labelKey} width={150} tick={{ ...axisTick, fill: INK.primary }} axisLine={false} tickLine={false} orientation={isRtl ? 'right' : 'left'}
          tickFormatter={(v) => (v.length > 22 ? v.slice(0, 21) + '…' : v)} />
        <Tooltip cursor={{ fill: '#f1f5f9' }} content={<Tip valueFormatter={valueFormatter} names={{ [dataKey]: name }} />} />
        <Bar dataKey={dataKey} name={name} fill={SERIES[0]} radius={isRtl ? [4, 0, 0, 4] : [0, 4, 4, 0]} maxBarSize={18}
          onClick={onSelect ? (d) => onSelect(d.payload ?? d) : undefined} className={onSelect ? 'cursor-pointer' : ''} animationDuration={500}>
          <LabelList dataKey={dataKey} position={isRtl ? 'left' : 'right'} formatter={valueFormatter || num} style={{ fill: INK.secondary, fontSize: 11 }} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

/* ---------- Donut (part-to-whole, ≤ 6 segments) with legend + hover highlight ---------- */
export function Donut({ data, valueFormatter, centerLabel, nameFormatter = (n) => n }) {
  const [active, setActive] = useState(null)
  const total = data.reduce((s, d) => s + d.value, 0)
  const shown = active !== null ? data[active] : null
  return (
    <div className="flex h-full items-center gap-4">
      <div className="relative h-full min-w-0 flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="92%" paddingAngle={1.5} stroke="#fff" strokeWidth={2}
              onMouseEnter={(_, i) => setActive(i)} onMouseLeave={() => setActive(null)} animationDuration={500}>
              {data.map((d, i) => <Cell key={d.name} fill={SERIES[i]} opacity={active === null || active === i ? 1 : 0.35} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <div className="text-lg font-semibold text-slate-900">{valueFormatter ? valueFormatter(shown ? shown.value : total) : num(shown ? shown.value : total)}</div>
          <div className="max-w-24 truncate text-[11px] text-slate-500">{shown ? nameFormatter(shown.name) : centerLabel}</div>
        </div>
      </div>
      <ul className="w-44 shrink-0 space-y-1.5 text-xs">
        {data.map((d, i) => (
          <li key={d.name} onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)}
            className={`flex cursor-default items-center gap-2 rounded px-1 py-0.5 ${active === i ? 'bg-slate-100' : ''}`}>
            <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: SERIES[i] }} />
            <span className="flex-1 truncate text-slate-700">{nameFormatter(d.name)}</span>
            <span className="tabular-nums text-slate-500">{total ? Math.round((d.value / total) * 100) : 0}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ---------- Stacked bars by category (fixed slot per series, legend + 2px gaps) ---------- */
export function StackedBars({ data, keys, names, labelKey = 'name' }) {
  const { isRtl } = useI18n()
  return (
    <div className="flex h-full flex-col">
      <ul className="mb-2 flex flex-wrap gap-x-4 gap-y-1 px-2 text-xs text-slate-600">
        {keys.map((k, i) => <li key={k} className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: SERIES[i] }} />{names[k]}</li>)}
      </ul>
      <div className="min-h-0 flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: 12, left: 4, bottom: 0 }} barCategoryGap={10}>
            <CartesianGrid stroke={INK.grid} horizontal={false} />
            <XAxis type="number" allowDecimals={false} tick={axisTick} axisLine={false} tickLine={false} reversed={isRtl} />
            <YAxis type="category" dataKey={labelKey} width={140} tick={{ ...axisTick, fill: INK.primary }} axisLine={false} tickLine={false} orientation={isRtl ? 'right' : 'left'} />
            <Tooltip cursor={{ fill: '#f1f5f9' }} content={<Tip names={names} />} />
            {keys.map((k, i) => <Bar key={k} dataKey={k} name={names[k]} stackId="s" fill={SERIES[i]} stroke="#fff" strokeWidth={1} maxBarSize={22} animationDuration={500} />)}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

/* ---------- Segmented 100% bar for a 2–4 part split, with labels (no chart lib) ---------- */
export function SplitBar({ parts, valueFormatter = num }) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1
  return (
    <div>
      <div className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-slate-100">
        {parts.map((p, i) => p.value > 0 && (
          <div key={p.label} title={`${p.label}: ${valueFormatter(p.value)}`} className="h-full first:rounded-s-full last:rounded-e-full transition-all"
            style={{ width: `${(p.value / total) * 100}%`, background: SERIES[p.slot ?? i] }} />
        ))}
      </div>
      <ul className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
        {parts.map((p, i) => (
          <li key={p.label} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: SERIES[p.slot ?? i] }} />
            <span className="flex-1 truncate text-slate-600">{p.label}</span>
            <span className="font-semibold tabular-nums text-slate-800">{valueFormatter(p.value)}</span>
            <span className="w-9 text-end tabular-nums text-slate-400">{Math.round((p.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ---------- KPI tile with delta vs previous period (icon + text, never colour alone) ---------- */
export function KpiTile({ label, value, change, icon: Icon, invert = false, hint }) {
  const { t } = useI18n()
  const flat = change === undefined || Math.abs(change) < 0.5
  const good = invert ? change < 0 : change > 0
  const DIcon = flat ? Minus : change > 0 ? TrendingUp : TrendingDown
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500">{label}</span>
        {Icon && <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600"><Icon size={16} /></span>}
      </div>
      <div className="mt-1 text-2xl font-semibold text-slate-900">{value}</div>
      {change !== undefined ? (
        <div className={`mt-1 flex items-center gap-1 text-xs font-medium ${flat ? 'text-slate-500' : good ? 'text-[#006c10]' : 'text-[#dc3c3d]'}`}>
          <DIcon size={13} />
          <span className="ltr">{flat ? '0%' : `${change > 0 ? '+' : ''}${Math.round(change)}%`}</span>
          <span className="font-normal text-slate-400">{t('vs previous period')}</span>
        </div>
      ) : hint ? <div className="mt-1 text-xs text-slate-400">{hint}</div> : null}
    </div>
  )
}

/* Plain data table used as every chart's table view */
export function DataTable({ columns, rows }) {
  return (
    <table className="table">
      <thead><tr>{columns.map((c) => <th key={c.key} className={c.num ? 'text-end' : ''}>{c.label}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{columns.map((c) => <td key={c.key} className={c.num ? 'text-end tabular-nums' : ''}>{c.format ? c.format(r[c.key], r) : r[c.key]}</td>)}</tr>)}</tbody>
    </table>
  )
}
