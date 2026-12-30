import { MAIN_TESTS } from './tests'

export const MAIN_LAB_ID = 'lab-main'

// Deterministic pseudo random so seed data is stable across reloads
let _s = 42
const rnd = () => { _s = (_s * 16807) % 2147483647; return (_s - 1) / 2147483646 }

const labs = [
  { id: MAIN_LAB_ID, type: 'main', name: 'Marshall Medical Group', code: 'MMG', owner: 'Dr. Rakesh Mehta', phone: '9810011001', email: 'contact@marshallmedical.test', address: '12, Ring Road, Lajpat Nagar', city: 'New Delhi', pincode: '110024', regNo: 'REG/DL/2014/0091', pathologist: 'Dr. Rakesh Mehta, MD (Pathology)', status: 'active', createdAt: '2024-01-10' },
  { id: 'lab-p1', type: 'partner', name: 'CarePlus Pathology', code: 'CPP', owner: 'Dr. Sneha Kapoor', phone: '9811122201', email: 'careplus@labs.test', address: '45, Sector 18 Market', city: 'Noida', pincode: '201301', regNo: 'REG/UP/2019/1145', pathologist: 'Dr. Sneha Kapoor, MD (Pathology)', status: 'active', createdAt: '2025-03-04' },
  { id: 'lab-p2', type: 'partner', name: 'Shree Sai Diagnostics', code: 'SSD', owner: 'Mr. Anil Verma', phone: '9811122202', email: 'shreesai@labs.test', address: 'Shop 7, MG Road', city: 'Gurugram', pincode: '122001', regNo: 'REG/HR/2020/0457', pathologist: 'Dr. Pooja Arora, DCP', status: 'active', createdAt: '2025-06-18' },
  { id: 'lab-p3', type: 'partner', name: 'HealthFirst Clinic Lab', code: 'HFC', owner: 'Dr. Imran Khan', phone: '9811122203', email: 'healthfirst@labs.test', address: '88, Rajouri Garden Main Market', city: 'New Delhi', pincode: '110027', regNo: 'REG/DL/2021/0782', pathologist: 'Dr. Imran Khan, MD (Pathology)', status: 'active', createdAt: '2025-09-02' },
  { id: 'lab-p4', type: 'partner', name: 'City Care Labs', code: 'CCL', owner: 'Ms. Ritu Sharma', phone: '9811122204', email: 'citycare@labs.test', address: '3, Model Town Phase 2', city: 'Faridabad', pincode: '121002', regNo: 'REG/HR/2022/0310', pathologist: 'Dr. Ritu Sharma, DCP', status: 'inactive', createdAt: '2026-11-20' },
]

const users = [
  { id: 'u1', labId: MAIN_LAB_ID, name: 'Rakesh Mehta', email: 'admin@marshall.test', password: 'admin123', role: 'Admin', active: true },
  { id: 'u2', labId: MAIN_LAB_ID, name: 'Neha Gupta', email: 'frontdesk@marshall.test', password: 'marshall123', role: 'Front Desk', active: true },
  { id: 'u3', labId: MAIN_LAB_ID, name: 'Vikas Singh', email: 'tech@marshall.test', password: 'marshall123', role: 'Technician', active: true },
  { id: 'u4', labId: 'lab-p1', name: 'Sneha Kapoor', email: 'careplus@lab.test', password: 'lab123', role: 'Admin', active: true },
  { id: 'u5', labId: 'lab-p1', name: 'Amit Joshi', email: 'amit@careplus.test', password: 'lab123', role: 'Front Desk', active: true },
  { id: 'u6', labId: 'lab-p2', name: 'Anil Verma', email: 'shreesai@lab.test', password: 'lab123', role: 'Admin', active: true },
  { id: 'u7', labId: 'lab-p3', name: 'Imran Khan', email: 'healthfirst@lab.test', password: 'lab123', role: 'Admin', active: true },
  { id: 'u8', labId: 'lab-p4', name: 'Ritu Sharma', email: 'citycare@lab.test', password: 'lab123', role: 'Admin', active: true },
]

const staff = [
  { id: 's1', labId: MAIN_LAB_ID, name: 'Ramesh Kumar', phone: '9899001101', role: 'Phlebotomist', area: 'Noida / Ghaziabad', status: 'active' },
  { id: 's2', labId: MAIN_LAB_ID, name: 'Sunil Yadav', phone: '9899001102', role: 'Phlebotomist', area: 'Gurugram', status: 'active' },
  { id: 's3', labId: MAIN_LAB_ID, name: 'Pinky Rawat', phone: '9899001103', role: 'Phlebotomist', area: 'West Delhi', status: 'active' },
  { id: 's4', labId: MAIN_LAB_ID, name: 'Deepak Chauhan', phone: '9899001104', role: 'Field Executive', area: 'South Delhi', status: 'active' },
  { id: 's5', labId: MAIN_LAB_ID, name: 'Manoj Tiwari', phone: '9899001105', role: 'Phlebotomist', area: 'Faridabad', status: 'on-leave' },
]

// Partner labs' own in-house tests (cloned from master with their own price/id)
const own = (labId, srcId, id, price) => {
  const src = MAIN_TESTS.find((x) => x.id === srcId)
  return { ...structuredClone(src), id, labId, price }
}
const tests = [
  ...MAIN_TESTS.map((x) => ({ ...x, labId: MAIN_LAB_ID })),
  own('lab-p1', 't1', 'p1t1', 300), own('lab-p1', 't2', 'p1t2', 100), own('lab-p1', 't4', 'p1t4', 70), own('lab-p1', 't5', 'p1t5', 70), own('lab-p1', 't25', 'p1t25', 130),
  own('lab-p2', 't1', 'p2t1', 320), own('lab-p2', 't3', 'p2t3', 120), own('lab-p2', 't23', 'p2t23', 350), own('lab-p2', 't21', 'p2t21', 180),
  own('lab-p3', 't1', 'p3t1', 330), own('lab-p3', 't4', 'p3t4', 75), own('lab-p3', 't25', 'p3t25', 140),
]

const imp = (labId, ids, date) => ids.map((testId) => ({ labId, testId, importedAt: date }))
const imports = [
  ...imp('lab-p1', ['t6', 't7', 't8', 't9', 't11', 't13', 't17', 't18', 't19'], '2025-03-06'),
  ...imp('lab-p2', ['t7', 't8', 't13', 't17', 't22', 't24'], '2025-06-20'),
  ...imp('lab-p3', ['t9', 't13', 't17', 't30'], '2025-09-05'),
]

const C = (id, labId, name, gender, age, phone, address, createdAt, email = '') => ({ id, labId, name, gender, age, phone, email, address, createdAt })
const customers = [
  C('c1', MAIN_LAB_ID, 'Arjun Malhotra', 'Male', 42, '9876500001', 'B-22, Defence Colony, New Delhi', '2026-11-02', 'arjun.m@mail.test'),
  C('c2', MAIN_LAB_ID, 'Priya Sharma', 'Female', 35, '9876500002', 'C-5, Greater Kailash I, New Delhi', '2026-11-08'),
  C('c3', MAIN_LAB_ID, 'Mohammed Faizan', 'Male', 58, '9876500003', '14, Jangpura Extension, New Delhi', '2026-11-20'),
  C('c4', MAIN_LAB_ID, 'Kavita Rao', 'Female', 29, '9876500004', 'A-101, Saket, New Delhi', '2026-12-05'),
  C('c5', 'lab-p1', 'Rohit Bansal', 'Male', 47, '9876500005', 'H-12, Sector 50, Noida', '2026-11-10'),
  C('c6', 'lab-p1', 'Anjali Mishra', 'Female', 31, '9876500006', 'Tower 4, Flat 902, Sector 62, Noida', '2026-11-15', 'anjali.m@mail.test'),
  C('c7', 'lab-p1', 'Suresh Pandey', 'Male', 66, '9876500007', 'D-44, Sector 19, Noida', '2026-11-28'),
  C('c8', 'lab-p1', 'Meera Nair', 'Female', 52, '9876500008', 'B-3, Indirapuram, Ghaziabad', '2026-12-04'),
  C('c9', 'lab-p1', 'Karan Thakur', 'Male', 24, '9876500009', 'PG Hostel, Sector 15, Noida', '2026-12-10'),
  C('c10', 'lab-p2', 'Neelam Chaudhary', 'Female', 44, '9876500010', 'DLF Phase 3, Gurugram', '2026-11-18'),
  C('c11', 'lab-p2', 'Vivek Ahuja', 'Male', 38, '9876500011', 'Sushant Lok 1, Gurugram', '2026-12-02'),
  C('c12', 'lab-p2', 'Fatima Sheikh', 'Female', 27, '9876500012', 'Sohna Road, Gurugram', '2026-12-09'),
  C('c13', 'lab-p3', 'Gurpreet Singh', 'Male', 55, '9876500013', 'J-Block, Rajouri Garden, New Delhi', '2026-11-25'),
  C('c14', 'lab-p3', 'Sunita Devi', 'Female', 61, '9876500014', 'Tagore Garden, New Delhi', '2026-12-07'),
  C('c15', 'lab-p3', 'Aditya Jain', 'Male', 33, '9876500015', 'Punjabi Bagh West, New Delhi', '2026-12-11'),
]

// ---------- Result generation ----------
export function genValue(p, gender, abnormalChance = 0.18) {
  if (p.type === 'text') {
    if (p.normal === '—') return p.name.includes('Rh') ? (rnd() > 0.1 ? 'Positive' : 'Negative') : ['A', 'B', 'O', 'AB'][Math.floor(rnd() * 4)]
    return p.normal
  }
  const low = gender === 'Female' && p.lowF !== undefined ? p.lowF : p.low
  const high = gender === 'Female' && p.highF !== undefined ? p.highF : p.high
  const span = high - low || high || 1
  let v
  const r = rnd()
  if (r < abnormalChance / 2 && low > 0) v = low - span * (0.05 + rnd() * 0.2)
  else if (r < abnormalChance) v = high + span * (0.05 + rnd() * 0.3)
  else v = low + span * (0.1 + rnd() * 0.8)
  const decimals = high >= 1000 ? 0 : high >= 100 ? 0 : high >= 10 ? 1 : high >= 2 ? 2 : 3
  return String(Number(Math.max(v, 0).toFixed(decimals)))
}

// ---------- Bookings & requests ----------
const bookings = []
const requests = []
let itemSeq = 1
const at = (d, h = 10) => `${d}T${String(h).padStart(2, '0')}:${String(Math.floor(rnd() * 60)).padStart(2, '0')}:00`

/**
 * items: [testId, status, discount?]
 * opts: { collection: 'lab'|'home', reqStatus, staffId, payment, sent }
 */
function mk(id, labId, customerId, date, items, opts = {}) {
  const cust = customers.find((c) => c.id === customerId)
  const isMain = labId === MAIN_LAB_ID
  const bItems = items.map(([testId, status, discount]) => {
    const test = tests.find((x) => x.id === testId)
    const source = isMain || test.labId === labId ? 'in-house' : 'main-lab'
    const it = {
      id: `it${itemSeq++}`, testId, source,
      performingLabId: source === 'in-house' ? labId : MAIN_LAB_ID,
      price: test.price, discount: discount ?? test.discount ?? 0,
      status, result: null, reportSentAt: null,
    }
    if (status === 'completed') {
      const values = {}
      test.parameters.forEach((p) => { values[p.name] = genValue(p, cust.gender) })
      it.result = { values, remarks: '', enteredBy: source === 'in-house' && !isMain ? 'Lab Technician' : 'Vikas Singh', enteredAt: at(date, 18) }
      if (opts.sent) it.reportSentAt = at(date, 19)
    }
    return it
  })
  const net = bItems.reduce((s, i) => s + i.price * (1 - i.discount / 100), 0)
  const payStatus = opts.payment || 'paid'
  const booking = {
    id, labId, customerId, createdAt: at(date, 9 + Math.floor(rnd() * 4)),
    collectionType: opts.collection || 'lab',
    collectionAddress: opts.collection === 'home' ? cust.address : '',
    staffId: isMain ? opts.staffId || null : null,
    payment: { status: payStatus, method: payStatus === 'pending' ? '' : ['Cash', 'UPI', 'Card'][Math.floor(rnd() * 3)], paidAmount: payStatus === 'paid' ? Math.round(net) : payStatus === 'partial' ? Math.round(net / 2) : 0 },
    notes: '', requestId: null, items: bItems,
  }
  const mainItems = bItems.filter((i) => i.source === 'main-lab')
  if (mainItems.length) {
    const rid = `REQ-${2000 + requests.length + 1}`
    const st = opts.reqStatus || 'pending'
    const history = [{ status: 'pending', at: booking.createdAt, note: 'Request raised' }]
    if (['approved', 'collected', 'completed'].includes(st)) history.push({ status: 'approved', at: at(date, 11), note: 'Approved & staff assigned' })
    if (['collected', 'completed'].includes(st)) history.push({ status: 'collected', at: at(date, 13), note: 'Sample collected' })
    if (st === 'completed') history.push({ status: 'completed', at: at(date, 18), note: 'All results published' })
    if (st === 'rejected') history.push({ status: 'rejected', at: at(date, 11), note: 'Rejected' })
    requests.push({
      id: rid, fromLabId: labId, bookingId: id, customerId, itemIds: mainItems.map((i) => i.id),
      collectionType: opts.collection || 'lab',
      address: opts.collection === 'home' ? cust.address : labs.find((l) => l.id === labId).address + ', ' + labs.find((l) => l.id === labId).city,
      preferredDate: date, preferredSlot: ['07:00 - 09:00', '09:00 - 11:00', '11:00 - 13:00'][Math.floor(rnd() * 3)],
      status: st, staffId: st === 'pending' || st === 'rejected' ? null : opts.staffId || 's1',
      rejectReason: st === 'rejected' ? 'Collection area not serviceable on requested date' : '',
      createdAt: booking.createdAt, history,
    })
    booking.requestId = rid
  }
  bookings.push(booking)
}

// ---------- ~6 months of historical activity (for dashboard charts & analytics) ----------
;(function generateHistory() {
  const FIRST_M = ['Rahul', 'Vikram', 'Sanjay', 'Ajay', 'Nitin', 'Harsh', 'Manish', 'Deepak', 'Yusuf', 'Omar', 'Ali', 'Ahmed', 'Kunal', 'Ravi', 'Tarun', 'Hassan']
  const FIRST_F = ['Pooja', 'Neha', 'Swati', 'Ritu', 'Aisha', 'Sara', 'Divya', 'Komal', 'Shalini', 'Zara', 'Nisha', 'Megha', 'Fatma', 'Leena']
  const LAST = ['Sharma', 'Verma', 'Gupta', 'Singh', 'Khan', 'Arora', 'Mehra', 'Bhatia', 'Saxena', 'Iqbal', 'Chopra', 'Kohli', 'Rana', 'Malik', 'Osman', 'Bashir']
  const AREAS = { [MAIN_LAB_ID]: ['Lajpat Nagar', 'Kalkaji', 'Saket', 'Hauz Khas', 'Malviya Nagar'], 'lab-p1': ['Sector 62, Noida', 'Sector 18, Noida', 'Indirapuram'], 'lab-p2': ['DLF Phase 2, Gurugram', 'Sohna Road, Gurugram'], 'lab-p3': ['Rajouri Garden', 'Tilak Nagar', 'Janakpuri'] }
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)]
  // Popular tests appear more than once so they are booked more often
  const POPULAR = ['t1', 't1', 't7', 't7', 't13', 't13', 't6', 't4', 't8', 't9', 't17', 't18', 't25', 't2', 't19', 't14', 't11', 't30', 't5', 't22', 't23', 't21', 't28', 't15', 't10']
  const labTests = (labId) => {
    if (labId === MAIN_LAB_ID) return POPULAR
    const ownByCode = Object.fromEntries(tests.filter((x) => x.labId === labId).map((x) => [MAIN_TESTS.find((m) => m.code === x.code).id, x.id]))
    const imported = imports.filter((i) => i.labId === labId).map((i) => i.testId)
    return POPULAR.map((id) => ownByCode[id] || (imported.includes(id) ? id : null)).filter(Boolean)
  }
  const labWeights = [[MAIN_LAB_ID, 0.4], ['lab-p1', 0.25], ['lab-p2', 0.2], ['lab-p3', 0.15]]
  const pickLab = () => { let r = rnd(); for (const [id, w] of labWeights) { if ((r -= w) < 0) return id } return MAIN_LAB_ID }

  let bk = 501, cust = 1
  const start = new Date('2026-06-15T00:00:00Z'), end = new Date('2026-12-11T00:00:00Z')
  for (let d = new Date(start), dayIdx = 0; d <= end; d.setUTCDate(d.getUTCDate() + 1), dayIdx++) {
    const date = d.toISOString().slice(0, 10)
    const growth = 0.6 + dayIdx / 180 // business grows over time
    const n = Math.floor(rnd() * 2.6 * growth + (d.getUTCDay() === 0 ? 0 : 0.4))
    for (let k = 0; k < n; k++) {
      const labId = pickLab()
      const existing = customers.filter((c) => c.labId === labId && c.createdAt <= date)
      let customerId
      if (existing.length && rnd() < 0.35) customerId = pick(existing).id
      else {
        const gender = rnd() < 0.5 ? 'Male' : 'Female'
        customerId = `h${cust++}`
        customers.push(C(customerId, labId, `${pick(gender === 'Male' ? FIRST_M : FIRST_F)} ${pick(LAST)}`, gender, 18 + Math.floor(rnd() * 60),
          `98${String(10000000 + Math.floor(rnd() * 89999999))}`, `${10 + Math.floor(rnd() * 180)}, ${pick(AREAS[labId])}`, date))
      }
      const pool = labTests(labId)
      const count = 1 + Math.floor(rnd() * rnd() * 3.5)
      const chosen = [...new Set(Array.from({ length: count }, () => pick(pool)))]
      const rejected = labId !== MAIN_LAB_ID && rnd() < 0.05
      const items = chosen.map((id) => {
        const inHouse = labId === MAIN_LAB_ID || tests.find((x) => x.id === id).labId === labId
        return [id, rejected && !inHouse ? 'rejected' : 'completed', rnd() < 0.2 ? pick([5, 10, 15]) : undefined]
      })
      const pr = rnd()
      mk(`BK-0${bk++}`, labId, customerId, date, items, {
        collection: rnd() < 0.3 ? 'home' : 'lab', reqStatus: rejected ? 'rejected' : 'completed', staffId: pick(['s1', 's2', 's3', 's4']),
        payment: pr < 0.9 ? 'paid' : pr < 0.96 ? 'partial' : 'pending', sent: rnd() < 0.75,
      })
    }
  }
})()

// Main lab own customers
mk('BK-1001', MAIN_LAB_ID, 'c1', '2026-11-02', [['t1', 'completed'], ['t7', 'completed'], ['t13', 'completed']], { sent: true })
mk('BK-1002', MAIN_LAB_ID, 'c2', '2026-11-08', [['t17', 'completed'], ['t18', 'completed', 10]], { collection: 'home', staffId: 's4', sent: true })
mk('BK-1003', MAIN_LAB_ID, 'c3', '2026-11-20', [['t6', 'completed'], ['t9', 'completed'], ['t15', 'completed']])
mk('BK-1004', MAIN_LAB_ID, 'c1', '2026-12-10', [['t8', 'sample-collected'], ['t19', 'sample-collected']], { payment: 'partial' })
mk('BK-1005', MAIN_LAB_ID, 'c4', '2026-12-12', [['t30', 'sample-pending', 15]], { collection: 'home', staffId: 's4', payment: 'pending' })

// CarePlus (lab-p1)
mk('BK-1006', 'lab-p1', 'c5', '2026-11-10', [['p1t1', 'completed'], ['t7', 'completed'], ['t6', 'completed']], { reqStatus: 'completed', staffId: 's1', sent: true })
mk('BK-1007', 'lab-p1', 'c6', '2026-11-15', [['p1t25', 'completed'], ['t13', 'completed']], { collection: 'home', reqStatus: 'completed', staffId: 's1' })
mk('BK-1008', 'lab-p1', 'c7', '2026-11-28', [['p1t4', 'completed'], ['t9', 'completed'], ['t17', 'completed', 5]], { reqStatus: 'completed', staffId: 's1', sent: true })
mk('BK-1009', 'lab-p1', 'c8', '2026-12-04', [['p1t1', 'completed'], ['t11', 'sample-collected'], ['t18', 'sample-collected']], { collection: 'home', reqStatus: 'collected', staffId: 's1' })
mk('BK-1010', 'lab-p1', 'c9', '2026-12-12', [['p1t2', 'sample-pending'], ['t8', 'approved'], ['t19', 'approved']], { reqStatus: 'approved', staffId: 's1', payment: 'pending' })
mk('BK-1011', 'lab-p1', 'c5', '2026-12-13', [['t17', 'requested'], ['t13', 'requested']], { collection: 'home', payment: 'pending' })

// Shree Sai (lab-p2)
mk('BK-1012', 'lab-p2', 'c10', '2026-11-18', [['p2t1', 'completed'], ['t8', 'completed'], ['t13', 'completed']], { reqStatus: 'completed', staffId: 's2', sent: true })
mk('BK-1013', 'lab-p2', 'c11', '2026-12-02', [['p2t23', 'completed'], ['t22', 'rejected']], { reqStatus: 'rejected' })
mk('BK-1014', 'lab-p2', 'c12', '2026-12-13', [['p2t3', 'sample-collected'], ['t7', 'requested'], ['t24', 'requested']], { collection: 'home', payment: 'partial' })

// HealthFirst (lab-p3)
mk('BK-1015', 'lab-p3', 'c13', '2026-11-25', [['p3t4', 'completed'], ['t30', 'completed']], { reqStatus: 'completed', staffId: 's3', sent: true })
mk('BK-1016', 'lab-p3', 'c14', '2026-12-07', [['p3t1', 'completed'], ['t9', 'sample-collected'], ['t13', 'sample-collected']], { collection: 'home', reqStatus: 'collected', staffId: 's3', payment: 'partial' })
mk('BK-1017', 'lab-p3', 'c15', '2026-12-12', [['p3t25', 'sample-pending'], ['t17', 'requested']], { payment: 'pending' })

// ---------- Marketing campaigns ----------
const banner = (line1, line2, from, to) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="800" height="450" fill="url(#g)"/><circle cx="700" cy="80" r="150" fill="#fff" opacity=".1"/><circle cx="90" cy="420" r="120" fill="#fff" opacity=".1"/><g fill="#fff" text-anchor="middle" font-family="Segoe UI,Arial,sans-serif"><text x="400" y="220" font-size="58" font-weight="700">${line1}</text><text x="400" y="285" font-size="32">${line2}</text></g></svg>`)}`
const camp = (id, labId, title, caption, image, date, createdBy, size, sent = true) => ({
  id, labId, title, caption, image, copyOf: null, createdBy, createdAt: `${date}T10:00:00`, lastSentAt: sent ? `${date}T10:15:00` : null, sending: false,
  recipients: customers.filter((c) => c.labId === labId && c.createdAt <= date).slice(-size).map((c, i) => ({
    customerId: c.id,
    status: !sent ? 'pending' : i % 13 === 5 ? 'failed' : i % 4 === 1 ? 'delivered' : 'read',
    updatedAt: sent ? `${date}T${11 + (i % 8)}:${String((i * 17) % 60).padStart(2, '0')}:00` : null,
  })),
})
const campaigns = [
  camp('cmp1', MAIN_LAB_ID, 'Full Body Checkup Offer', 'Hello from Marshall Medical Group!\n\nBook a full body checkup this month and get 15% off.\n\nHome sample collection is available. Reply to this message to book.', banner('Full Body Checkup', '15% off this month', '#1a4fb5', '#2f7cf6'), '2026-12-05', 'Rakesh Mehta', 40),
  camp('cmp2', MAIN_LAB_ID, 'Home Sample Collection', 'Skip the queue. Our staff can collect your sample at home.\n\nMorning slots from 7 AM. Reply to this message to book.', banner('Home Collection', 'Morning slots from 7 AM', '#0f766e', '#14b8a6'), '2026-12-18', 'Neha Gupta', 28),
  camp('cmp3', MAIN_LAB_ID, 'New Year Health Package', 'Start the new year with a health checkup at Marshall Medical Group.\n\nReply to this message to know more.', banner('New Year, Healthy You', 'Book your checkup', '#6d28d9', '#a855f7'), '2026-12-28', 'Rakesh Mehta', 35, false),
  camp('cmp4', 'lab-p1', 'Weekend Checkup Camp', 'Visit CarePlus Pathology this weekend for a health checkup.\n\nReply to this message to book your slot.', banner('Weekend Checkup', 'CarePlus Pathology, Noida', '#be185d', '#f43f5e'), '2026-12-12', 'Sneha Kapoor', 18),
]

export function buildSeed() {
  return structuredClone({ labs, users, staff, tests, imports, customers, bookings, requests, campaigns })
}
