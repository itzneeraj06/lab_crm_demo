import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import { buildSeed, MAIN_LAB_ID } from '../data/seed'
import { uid, isValidPhone } from '../utils/helpers'
import { advanceCampaign, pickOutcome } from '../utils/campaigns'
import { useT } from '../i18n'

const KEY = 'labcrm-db-v3' // bump when seed data shape/history changes
const AUTH_KEY = 'labcrm-auth-v1'
const StoreCtx = createContext(null)

const load = () => {
  try { const raw = localStorage.getItem(KEY); if (raw) { const saved = JSON.parse(raw); return saved.campaigns ? saved : { ...saved, campaigns: buildSeed().campaigns } } } catch { /* ignore */ }
  return buildSeed()
}
const now = () => new Date().toISOString()
const pad = (n) => String(n)

export function StoreProvider({ children }) {
  const [db, setDb] = useState(load)
  const [userId, setUserId] = useState(() => localStorage.getItem(AUTH_KEY))
  const [toast, setToast] = useState(null)
  const t = useT()

  useEffect(() => { userId ? localStorage.setItem(AUTH_KEY, userId) : localStorage.removeItem(AUTH_KEY) }, [userId])

  const notify = useCallback((msg, type = 'success') => {
    setToast({ msg, type, id: Date.now() })
    setTimeout(() => setToast(null), 3000)
  }, [])

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(db)) }
    catch { notify(t('Browser storage is full. Delete old campaigns with images.'), 'error') }
  }, [db, notify, t])

  // Moves simulated WhatsApp deliveries forward; resumes after a page reload
  const isSending = db.campaigns.some((c) => c.sending)
  useEffect(() => {
    if (!isSending) return
    const timer = setInterval(() => setDb((prev) => {
      const campaigns = structuredClone(prev.campaigns)
      campaigns.filter((c) => c.sending).forEach((c) => advanceCampaign(c, now()))
      return { ...prev, campaigns }
    }), 700)
    return () => clearInterval(timer)
  }, [isSending])

  const user = db.users.find((u) => u.id === userId) || null
  const lab = user ? db.labs.find((l) => l.id === user.labId) : null
  const isMain = lab?.type === 'main'

  const update = (fn) => setDb((prev) => { const next = structuredClone(prev); fn(next); return next })

  // ---------- Auth ----------
  const login = (email, password) => {
    const u = db.users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase() && x.password === password)
    if (!u) return 'Invalid email or password'
    if (!u.active) return 'This user account is disabled'
    const l = db.labs.find((x) => x.id === u.labId)
    if (l.status !== 'active') return 'This lab account is inactive. Please contact the main lab.'
    setUserId(u.id)
    return null
  }
  const logout = () => setUserId(null)
  const resetData = () => { localStorage.removeItem(KEY); setDb(buildSeed()); notify(t('Demo data reset')) }

  // ---------- Lookups ----------
  const getLab = (id) => db.labs.find((l) => l.id === id)
  const getTest = (id) => db.tests.find((t) => t.id === id)
  const getCustomer = (id) => db.customers.find((c) => c.id === id)
  const getStaff = (id) => db.staff.find((s) => s.id === id)
  const getBooking = (id) => db.bookings.find((b) => b.id === id)
  const getRequest = (id) => db.requests.find((r) => r.id === id)

  /** Tests the current lab can book: own tests + (partner) imported main-lab tests */
  const availableTests = useMemo(() => {
    if (!lab) return []
    const ownTests = db.tests.filter((t) => t.labId === lab.id && t.active)
    if (lab.type === 'main') return ownTests.map((t) => ({ ...t, source: 'in-house' }))
    const importedIds = db.imports.filter((i) => i.labId === lab.id).map((i) => i.testId)
    const imported = db.tests.filter((t) => importedIds.includes(t.id) && t.active)
    return [...ownTests.map((t) => ({ ...t, source: 'in-house' })), ...imported.map((t) => ({ ...t, source: 'main-lab' }))]
  }, [db.tests, db.imports, lab])

  /**
   * Bookings visible to the current lab.
   * Main lab: own bookings + partner bookings that raised a request (only main-lab items are visible).
   * Partner: own bookings only.
   */
  const visibleBookings = useMemo(() => {
    if (!lab) return []
    if (lab.type !== 'main') return db.bookings.filter((b) => b.labId === lab.id)
    return db.bookings
      .filter((b) => b.labId === lab.id || b.requestId)
      .map((b) => b.labId === lab.id ? b : { ...b, items: b.items.filter((i) => i.source === 'main-lab'), referred: true })
  }, [db.bookings, lab])

  const visibleCustomers = useMemo(() => {
    if (!lab) return []
    if (lab.type !== 'main') return db.customers.filter((c) => c.labId === lab.id)
    const referredIds = new Set(db.requests.map((r) => r.customerId))
    return db.customers.filter((c) => c.labId === lab.id || referredIds.has(c.id))
  }, [db.customers, db.requests, lab])

  const visibleRequests = useMemo(() => {
    if (!lab) return []
    return lab.type === 'main' ? db.requests : db.requests.filter((r) => r.fromLabId === lab.id)
  }, [db.requests, lab])

  /** Marketing audience: only the lab's own customers, never those referred by a partner lab */
  const myCustomers = useMemo(() => db.customers.filter((c) => c.labId === lab?.id).sort((a, b) => a.name.localeCompare(b.name)), [db.customers, lab])
  const visibleCampaigns = useMemo(() => db.campaigns.filter((c) => c.labId === lab?.id), [db.campaigns, lab])

  // ---------- Labs / Users / Staff ----------
  const addLab = (data, admin) => {
    const id = uid('lab-')
    update((d) => {
      d.labs.push({ ...data, id, type: 'partner', status: 'active', createdAt: now().slice(0, 10) })
      d.users.push({ id: uid('u'), labId: id, name: admin.name, email: admin.email, password: admin.password, role: 'Admin', active: true })
    })
    return id
  }
  const updateLab = (id, patch) => update((d) => { Object.assign(d.labs.find((l) => l.id === id), patch) })
  const addUser = (data) => update((d) => { d.users.push({ ...data, id: uid('u'), active: true }) })
  const updateUser = (id, patch) => update((d) => { Object.assign(d.users.find((u) => u.id === id), patch) })
  const addStaff = (data) => update((d) => { d.staff.push({ ...data, id: uid('s'), labId: MAIN_LAB_ID, status: 'active' }) })
  const updateStaff = (id, patch) => update((d) => { Object.assign(d.staff.find((s) => s.id === id), patch) })

  // ---------- Tests ----------
  const saveTest = (test) => update((d) => {
    if (test.id) Object.assign(d.tests.find((t) => t.id === test.id), test)
    else d.tests.push({ ...test, id: uid('t'), labId: lab.id, active: true })
  })
  const deleteTest = (id) => update((d) => {
    d.tests = d.tests.filter((t) => t.id !== id)
    d.imports = d.imports.filter((i) => i.testId !== id)
  })
  const importTests = (testIds) => update((d) => {
    testIds.forEach((testId) => {
      if (!d.imports.some((i) => i.labId === lab.id && i.testId === testId)) d.imports.push({ labId: lab.id, testId, importedAt: now().slice(0, 10) })
    })
  })
  const removeImport = (testId) => update((d) => { d.imports = d.imports.filter((i) => !(i.labId === lab.id && i.testId === testId)) })

  // ---------- Customers ----------
  const addCustomer = (data) => {
    const id = uid('c')
    update((d) => { d.customers.push({ ...data, id, labId: lab.id, createdAt: now().slice(0, 10) }) })
    return id
  }
  const updateCustomer = (id, patch) => update((d) => { Object.assign(d.customers.find((c) => c.id === id), patch) })

  // ---------- Bookings ----------
  /**
   * items: [{ testId, price, discount, source }]
   * opts:  { collectionType, collectionAddress, preferredDate, preferredSlot, staffId, payment, notes }
   */
  const createBooking = (customerId, items, opts) => {
    const seq = Math.max(1000, ...db.bookings.map((b) => parseInt(b.id.split('-')[1]) || 0)) + 1
    const id = `BK-${pad(seq)}`
    update((d) => {
      const bItems = items.map((i) => ({
        id: uid('it'), testId: i.testId, source: i.source,
        performingLabId: i.source === 'in-house' ? lab.id : MAIN_LAB_ID,
        price: Number(i.price), discount: Number(i.discount) || 0,
        status: i.source === 'in-house' ? 'sample-pending' : 'requested',
        result: null, reportSentAt: null,
      }))
      const booking = {
        id, labId: lab.id, customerId, createdAt: now(),
        collectionType: opts.collectionType, collectionAddress: opts.collectionAddress || '',
        staffId: isMain ? opts.staffId || null : null,
        payment: opts.payment, notes: opts.notes || '', requestId: null, items: bItems,
      }
      const mainItems = bItems.filter((i) => i.source === 'main-lab')
      if (mainItems.length) {
        const rseq = Math.max(2000, ...d.requests.map((r) => parseInt(r.id.split('-')[1]) || 0)) + 1
        const rid = `REQ-${rseq}`
        d.requests.push({
          id: rid, fromLabId: lab.id, bookingId: id, customerId, itemIds: mainItems.map((i) => i.id),
          collectionType: opts.collectionType,
          address: opts.collectionType === 'home' ? opts.collectionAddress : `${lab.address}, ${lab.city}`,
          preferredDate: opts.preferredDate, preferredSlot: opts.preferredSlot,
          status: 'pending', staffId: null, rejectReason: '', createdAt: now(),
          history: [{ status: 'pending', at: now(), note: 'Request raised by {name}', vars: { name: user.name } }],
        })
        booking.requestId = rid
      }
      d.bookings.push(booking)
    })
    return id
  }

  const setItemStatus = (bookingId, itemId, status) => update((d) => {
    d.bookings.find((b) => b.id === bookingId).items.find((i) => i.id === itemId).status = status
  })

  const saveResult = (bookingId, itemId, values, remarks) => update((d) => {
    const b = d.bookings.find((x) => x.id === bookingId)
    const it = b.items.find((i) => i.id === itemId)
    it.result = { values, remarks, enteredBy: user.name, enteredAt: now() }
    it.status = 'completed'
    if (b.requestId) {
      const r = d.requests.find((x) => x.id === b.requestId)
      const allDone = r.itemIds.every((iid) => b.items.find((i) => i.id === iid).status === 'completed')
      if (allDone && r.status !== 'completed') { r.status = 'completed'; r.history.push({ status: 'completed', at: now(), note: 'All results published' }) }
    }
  })

  const markReportSent = (bookingId, itemId) => update((d) => {
    d.bookings.find((b) => b.id === bookingId).items.find((i) => i.id === itemId).reportSentAt = now()
  })

  const updatePayment = (bookingId, payment) => update((d) => { d.bookings.find((b) => b.id === bookingId).payment = payment })
  const assignBookingStaff = (bookingId, staffId) => update((d) => { d.bookings.find((b) => b.id === bookingId).staffId = staffId })

  // ---------- Requests (main lab) ----------
  const setReqItems = (d, r, status) => {
    const b = d.bookings.find((x) => x.id === r.bookingId)
    b.items.forEach((i) => { if (r.itemIds.includes(i.id) && i.status !== 'completed') i.status = status })
  }
  const approveRequest = (id, staffId, note) => update((d) => {
    const r = d.requests.find((x) => x.id === id)
    r.status = 'approved'; r.staffId = staffId
    r.history.push({ status: 'approved', at: now(), ...(note ? { note } : { note: 'Approved. Assigned to {name}', vars: { name: d.staff.find((s) => s.id === staffId)?.name } }) })
    setReqItems(d, r, 'approved')
  })
  const reassignStaff = (id, staffId) => update((d) => {
    const r = d.requests.find((x) => x.id === id)
    r.staffId = staffId
    r.history.push({ status: r.status, at: now(), note: 'Re-assigned to {name}', vars: { name: d.staff.find((s) => s.id === staffId)?.name } })
  })
  const rejectRequest = (id, reason) => update((d) => {
    const r = d.requests.find((x) => x.id === id)
    r.status = 'rejected'; r.rejectReason = reason
    r.history.push({ status: 'rejected', at: now(), note: reason })
    setReqItems(d, r, 'rejected')
  })
  const markCollected = (id) => update((d) => {
    const r = d.requests.find((x) => x.id === id)
    r.status = 'collected'
    r.history.push({ status: 'collected', at: now(), note: 'Sample collected by {name}', vars: { name: d.staff.find((s) => s.id === r.staffId)?.name || '—' } })
    setReqItems(d, r, 'sample-collected')
  })

  // ---------- Marketing campaigns ----------
  const newRecipients = (ids) => ids.map((customerId) => ({ customerId, status: 'pending', updatedAt: null }))
  const startSending = (d, c) => {
    const waiting = c.recipients.filter((r) => r.status === 'pending')
    if (!waiting.length || c.sending) return
    waiting.forEach((r) => { r.target = pickOutcome(isValidPhone(d.customers.find((x) => x.id === r.customerId)?.phone)) })
    c.sending = true; c.lastSentAt = now()
  }
  const createCampaign = ({ customerIds, ...data }, run) => {
    const id = uid('cmp')
    update((d) => {
      const c = { ...data, id, labId: lab.id, copyOf: null, createdBy: user.name, createdAt: now(), lastSentAt: null, sending: false, recipients: newRecipients(customerIds) }
      d.campaigns.push(c)
      if (run) startSending(d, c)
    })
    return id
  }
  const updateCampaign = (id, patch) => update((d) => { Object.assign(d.campaigns.find((c) => c.id === id), patch) })
  const deleteCampaign = (id) => update((d) => { d.campaigns = d.campaigns.filter((c) => c.id !== id) })
  const runCampaign = (id) => update((d) => { startSending(d, d.campaigns.find((c) => c.id === id)) })
  /** Copy as a new draft, keeping only recipients whose message status is in `statuses` */
  const duplicateCampaign = (id, statuses) => {
    const src = db.campaigns.find((c) => c.id === id)
    const newId = createCampaign({ title: src.title, caption: src.caption, image: src.image, customerIds: src.recipients.filter((r) => statuses.includes(r.status)).map((r) => r.customerId) }, false)
    updateCampaign(newId, { copyOf: id })
    return newId
  }
  const addCampaignRecipients = (id, customerIds) => update((d) => { d.campaigns.find((c) => c.id === id).recipients.push(...newRecipients(customerIds)) })
  const removeCampaignRecipient = (id, customerId) => update((d) => {
    const c = d.campaigns.find((x) => x.id === id)
    c.recipients = c.recipients.filter((r) => r.customerId !== customerId)
  })

  const value = {
    db, user, lab, isMain, toast, notify, login, logout, resetData,
    getLab, getTest, getCustomer, getStaff, getBooking, getRequest,
    availableTests, visibleBookings, visibleCustomers, visibleRequests,
    addLab, updateLab, addUser, updateUser, addStaff, updateStaff,
    saveTest, deleteTest, importTests, removeImport,
    addCustomer, updateCustomer, createBooking, setItemStatus, saveResult, markReportSent, updatePayment, assignBookingStaff,
    approveRequest, reassignStaff, rejectRequest, markCollected,
    myCustomers, visibleCampaigns, createCampaign, updateCampaign, deleteCampaign, runCampaign, duplicateCampaign, addCampaignRecipients, removeCampaignRecipient,
  }
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>
}

export const useStore = () => useContext(StoreCtx)
export { MAIN_LAB_ID }
