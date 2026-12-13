export const money = (v) => '₹' + Math.round(Number(v) || 0).toLocaleString('en-IN')

export const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'
export const fmtDateTime = (d) => d ? new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'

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

export const whatsappLink = (phone, text) => {
  const digits = String(phone).replace(/\D/g, '')
  const num = digits.length === 10 ? '91' + digits : digits
  return `https://wa.me/${num}?text=${encodeURIComponent(text)}`
}

export const initials = (name = '') => name.split(' ').filter(Boolean).slice(0, 2).map((s) => s[0]).join('').toUpperCase()
