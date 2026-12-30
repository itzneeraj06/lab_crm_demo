export const CAMPAIGN_STATUS = {
  draft: { label: 'Draft', color: 'slate' },
  sending: { label: 'Sending', color: 'amber' },
  sent: { label: 'Sent', color: 'emerald' },
}
// Each recipient has exactly one of these, the furthest step the message reached.
export const MESSAGE_STATUS = {
  pending: { label: 'Pending', color: 'amber' },
  sent: { label: 'Sent', color: 'emerald' },
  delivered: { label: 'Delivered', color: 'blue' },
  read: { label: 'Read', color: 'violet' },
  failed: { label: 'Failed', color: 'rose' },
}

export const campaignStatus = (c) => c.sending ? 'sending' : c.lastSentAt ? 'sent' : 'draft'

export const countByStatus = (c) => {
  const n = { pending: 0, sent: 0, delivered: 0, read: 0, failed: 0 }
  c.recipients.forEach((r) => { n[r.status]++ })
  return n
}

// ---------- Simulated WhatsApp delivery (replace with WhatsApp Business API + status webhooks) ----------
const NEXT = { pending: 'sent', sent: 'delivered', delivered: 'read' }

/** Decide where a message will end up when a send starts. */
export const pickOutcome = (validPhone) => {
  if (!validPhone) return 'failed'
  const r = Math.random()
  return r < 0.06 ? 'failed' : r < 0.3 ? 'delivered' : 'read'
}

/** Move a sending campaign one step forward (mutates c). */
export const advanceCampaign = (c, at) => {
  let quota = Math.max(1, Math.ceil(c.recipients.length / 12)) // new messages handed over per tick
  c.recipients.forEach((r) => {
    if (!r.target) return
    if (r.status === 'pending') { if (quota-- <= 0) return } else if (Math.random() < 0.5) return
    r.status = r.status === 'pending' && r.target === 'failed' ? 'failed' : NEXT[r.status]
    r.updatedAt = at
    if (r.status === r.target) delete r.target
  })
  if (!c.recipients.some((r) => r.target)) c.sending = false
}
