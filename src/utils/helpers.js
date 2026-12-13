// Formatting preferences, set by the I18nProvider on every render (locale + currency).
// Latin digits are forced in every language so typed lab values and displayed numbers match.
const prefs = { locale: 'en-GB', currency: 'INR', dialCode: '91' }
export const setFormatPrefs = (p) => Object.assign(prefs, p)
const loc = () => `${prefs.locale}-u-nu-latn`

export const money = (v) => {
  const n = Math.round(Number(v) || 0)
  try {
    return new Intl.NumberFormat(prefs.currency === 'INR' ? 'en-IN' : loc(), { style: 'currency', currency: prefs.currency, maximumFractionDigits: 0, currencyDisplay: prefs.currency === 'INR' ? 'symbol' : 'narrowSymbol' }).format(n)
  } catch { return `${prefs.currency} ${n.toLocaleString()}` }
}
export const num = (v) => new Intl.NumberFormat(loc()).format(Number(v) || 0)
export const compactMoney = (v) => {
  try { return new Intl.NumberFormat(loc(), { style: 'currency', currency: prefs.currency, notation: 'compact', maximumFractionDigits: 1, currencyDisplay: 'narrowSymbol' }).format(Number(v) || 0) }
  catch { return money(v) }
}

export const fmtDate = (d) => d ? new Date(d).toLocaleDateString(loc(), { day: '2-digit', month: 'short', year: 'numeric' }) : '—'
export const fmtDateTime = (d) => d ? new Date(d).toLocaleString(loc(), { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'
export const fmtShortDate = (d) => new Date(d).toLocaleDateString(loc(), { day: 'numeric', month: 'short' })
export const fmtMonth = (d) => new Date(d).toLocaleDateString(loc(), { month: 'short', year: '2-digit' })
/** yyyy-mm-dd for <input type="date">, offset by N days from today */
export const isoDayInput = (offsetDays = 0) => { const d = new Date(); d.setDate(d.getDate() + offsetDays); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
export const fmtLongDate =(d) => new Date(d).toLocaleDateString(loc(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

export const netPrice = (item) => item.price * (1 - (Number(item.discount) || 0) / 100)
export const bookingTotals = (b) => {
  const gross = b.items.reduce((s, i) => s + Number(i.price), 0)
  const net = b.items.filter((i) => i.status !== 'rejected').reduce((s, i) => s + netPrice(i), 0)
  const discount = b.items.filter((i) => i.status !== 'rejected').reduce((s, i) => s + (i.price - netPrice(i)), 0)
  return { gross, net, discount, due: Math.max(net - (b.payment?.paidAmount || 0), 0) }
}

export const refRange = (p, gender) => {
  if (p.type === 'text') return p.normal === '—' ? '—' : p.normal
  const low = gender === 'Female' && p.lowF !== undefined ? p.lowF : p.low
  const high = gender === 'Female' && p.highF !== undefined ? p.highF : p.high
  if (low === 0) return `< ${high}`
  return `${low} - ${high}`
}

export const flagFor = (p, value, gender) => {
  if (value === undefined || value === null || value === '') return ''
  if (p.type === 'text') {
    if (p.normal === '—') return ''
    return String(value).trim().toLowerCase() === String(p.normal).toLowerCase() ? '' : 'Abnormal'
  }
  const v = parseFloat(value)
  if (Number.isNaN(v)) return ''
  const low = gender === 'Female' && p.lowF !== undefined ? p.lowF : p.low
  const high = gender === 'Female' && p.highF !== undefined ? p.highF : p.high
  if (v < low) return 'Low'
  if (v > high) return 'High'
  return ''
}

export const ITEM_STATUS = {
  'sample-pending': { label: 'Sample Pending', color: 'amber' },
  requested: { label: 'Requested', color: 'violet' },
  approved: { label: 'Approved', color: 'sky' },
  'sample-collected': { label: 'Sample Collected', color: 'blue' },
  completed: { label: 'Report Ready', color: 'emerald' },
  rejected: { label: 'Rejected', color: 'rose' },
}
export const REQ_STATUS = {
  pending: { label: 'Pending Approval', color: 'amber' },
  approved: { label: 'Approved', color: 'sky' },
  collected: { label: 'Sample Collected', color: 'blue' },
  completed: { label: 'Completed', color: 'emerald' },
  rejected: { label: 'Rejected', color: 'rose' },
}
export const PAY_STATUS = {
  paid: { label: 'Paid', color: 'emerald' },
  partial: { label: 'Partially Paid', color: 'amber' },
  pending: { label: 'Unpaid', color: 'rose' },
}

export const uid = (p = 'id') => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
export const genPassword = () => Math.random().toString(36).slice(2, 6) + '@' + Math.floor(1000 + Math.random() * 9000)

/**
 * International WhatsApp number. "+249912345678" / "00249…" are used as-is;
 * a local number ("0912345678", "9876500001") gets the lab's default country code (Settings → Language & Region).
 */
export const toIntlNumber = (phone) => {
  const raw = String(phone).trim()
  const digits = raw.replace(/\D/g, '')
  if (raw.startsWith('+')) return digits
  if (digits.startsWith('00')) return digits.slice(2)
  return String(prefs.dialCode || '91') + digits.replace(/^0+/, '')
}
export const isValidPhone = (phone) => /^\+?\d{7,15}$/.test(String(phone).replace(/[\s-]/g, ''))
export const whatsappLink = (phone, text) => `https://wa.me/${toIntlNumber(phone)}?text=${encodeURIComponent(text)}`

export const initials = (name = '') => name.split(' ').filter(Boolean).slice(0, 2).map((s) => s[0]).join('').toUpperCase()
