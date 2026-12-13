import { netPrice, flagFor } from './helpers'

/* Categorical palette — fixed slot order (validated for adjacent-pair colour-blind safety). */
export const SERIES = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647']
export const INK = { primary: '#191919', secondary: '#666666', grid: '#e7e7e7', axis: '#c2c2c2' }

const DAY = 86400000
export const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x }
export const isoDay = (d) => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}` }

export const RANGES = [
  { value: 7, label: 'Last 7 days' },
  { value: 30, label: 'Last 30 days' },
  { value: 90, label: 'Last 90 days' },
  { value: 180, label: 'Last 6 months' },
]

/** Current [start, end) window and the previous window of the same length. */
export function windowFor(days, now = new Date()) {
  const end = new Date(startOfDay(now).getTime() + DAY)
  const start = new Date(end.getTime() - days * DAY)
  const prevStart = new Date(start.getTime() - days * DAY)
  return { start, end, prevStart, prevEnd: start }
}
export const customWindow = (from, to) => {
  const start = startOfDay(from), end = new Date(startOfDay(to).getTime() + DAY)
  const len = end - start
  return { start, end, prevStart: new Date(start - len), prevEnd: start }
}

export const inWindow = (iso, s, e) => { const t = new Date(iso).getTime(); return t >= s.getTime() && t < e.getTime() }

/** Flatten bookings to items with booking + test context. */
export const flatItems = (bookings, getTest) => bookings.flatMap((b) => b.items.map((i) => ({ ...i, booking: b, test: getTest(i.testId) })))

/** Headline metrics for a set of bookings. Money only counts bookings owned by `labId`. */
export function metrics(bookings, labId, getTest, getCustomer) {
  const own = bookings.filter((b) => b.labId === labId)
  const items = flatItems(bookings, getTest).filter((i) => i.status !== 'rejected')
  const ownItems = items.filter((i) => i.booking.labId === labId)
  const revenue = ownItems.reduce((s, i) => s + netPrice(i), 0)
  const gross = ownItems.reduce((s, i) => s + i.price, 0)
  const collected = own.reduce((s, b) => s + (b.payment.paidAmount || 0), 0)
  const done = items.filter((i) => i.status === 'completed')
  const abnormal = done.filter((i) => {
    const c = getCustomer(i.booking.customerId)
    return i.test.parameters.some((p) => flagFor(p, i.result?.values?.[p.name], c.gender))
  }).length
  return {
    revenue, gross, collected, discount: gross - revenue, outstanding: Math.max(revenue - collected, 0),
    bookings: bookings.length, tests: items.length, reports: done.length,
    avgOrder: own.length ? revenue / own.length : 0,
    abnormalRate: done.length ? (abnormal / done.length) * 100 : 0,
    customers: new Set(bookings.map((b) => b.customerId)).size,
  }
}

export const delta = (cur, prev) => (prev ? ((cur - prev) / prev) * 100 : cur ? 100 : 0)

/** Time series bucketed by day / week / month depending on window length. */
export function timeSeries(bookings, labId, { start, end }) {
  const days = Math.round((end - start) / DAY)
  const bucket = days <= 31 ? 'day' : days <= 120 ? 'week' : 'month'
  const keyOf = (d) => {
    const x = startOfDay(d)
    if (bucket === 'week') { const dow = (x.getDay() + 6) % 7; x.setDate(x.getDate() - dow) }
    if (bucket === 'month') x.setDate(1)
    return isoDay(x)
  }
  const buckets = new Map()
  for (let t = startOfDay(start); t < end; t = new Date(t.getTime() + DAY)) {
    const k = keyOf(t)
    if (!buckets.has(k)) buckets.set(k, { key: k, revenue: 0, bookings: 0, tests: 0 })
  }
  bookings.forEach((b) => {
    const row = buckets.get(keyOf(b.createdAt)); if (!row) return
    row.bookings += 1
    b.items.forEach((i) => {
      if (i.status === 'rejected') return
      row.tests += 1
      if (b.labId === labId) row.revenue += netPrice(i)
    })
  })
  return { bucket, rows: [...buckets.values()].map((r) => ({ ...r, revenue: Math.round(r.revenue) })) }
}

/** Ranked tests by count or revenue. */
export function topTests(items, by = 'count', limit = 8) {
  const m = new Map()
  items.filter((i) => i.status !== 'rejected').forEach((i) => {
    const r = m.get(i.testId) || { id: i.testId, name: i.test.name, code: i.test.code, count: 0, revenue: 0 }
    r.count += 1; r.revenue += netPrice(i); m.set(i.testId, r)
  })
  return [...m.values()].map((r) => ({ ...r, revenue: Math.round(r.revenue) })).sort((a, b) => b[by] - a[by]).slice(0, limit)
}

/** Part-to-whole by test category: top 5 + "Other". */
export function categoryMix(items, by = 'count') {
  const m = new Map()
  items.filter((i) => i.status !== 'rejected').forEach((i) => {
    const k = i.test.category
    m.set(k, (m.get(k) || 0) + (by === 'count' ? 1 : netPrice(i)))
  })
  const sorted = [...m.entries()].map(([name, value]) => ({ name, value: Math.round(value) })).sort((a, b) => b.value - a.value)
  if (sorted.length <= 6) return sorted
  const other = sorted.slice(5).reduce((s, r) => s + r.value, 0)
  return [...sorted.slice(0, 5), { name: 'Other', value: other }]
}

export const countBy = (arr, fn) => arr.reduce((m, x) => { const k = fn(x); m[k] = (m[k] || 0) + 1; return m }, {})

/** Per-partner-lab request breakdown (main lab view). */
export const REQ_ORDER = ['pending', 'approved', 'collected', 'completed', 'rejected']
export function labRequests(requests, labs, { start, end }) {
  return labs.filter((l) => l.type === 'partner').map((l) => {
    const rs = requests.filter((r) => r.fromLabId === l.id && inWindow(r.createdAt, start, end))
    const row = { name: l.name, id: l.id, total: rs.length }
    REQ_ORDER.forEach((s) => { row[s] = rs.filter((r) => r.status === s).length })
    return row
  }).filter((r) => r.total > 0).sort((a, b) => b.total - a.total)
}

/** CSV download helper (UTF-8 with BOM so Excel opens Arabic/Hindi text correctly). */
export function downloadCsv(filename, header, rows) {
  const esc = (v) => { const s = String(v ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s }
  const csv = [header, ...rows].map((r) => r.map(esc).join(',')).join('\n')
  const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: filename })
  document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url)
}
