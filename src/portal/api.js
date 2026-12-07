// Talks to the COMMERZA public order API. No sign-in, no cookies, no token other than the one in the link.
// The two values come from config/order-portal.json at build time (see vite.config.js).
const cfg = typeof __PORTAL_CONFIG__ !== 'undefined' ? __PORTAL_CONFIG__ : { apiBaseUrl: '', companyCode: '' }

export const apiBaseUrl = (cfg.apiBaseUrl || '').replace(/\/+$/, '')
export const companyCode = (cfg.companyCode || '').trim()
export const portalConfigured = !!apiBaseUrl && !!companyCode

const BASE = `${apiBaseUrl}/api/v1/public/order-check`

/** Throws an Error with a plain message the visitor can read. */
async function call(path, init, { timeout = 30_000, tooMany, notReached = 'The service could not be reached. Please try again.' } = {}) {
  if (!portalConfigured) throw new Error('This service is not available right now.')
  const ctl = new AbortController()
  const timer = setTimeout(() => ctl.abort(), timeout)
  let res
  try {
    res = await fetch(`${BASE}${path}`, { ...init, signal: ctl.signal, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store' })
  } catch {
    throw new Error(notReached)
  } finally {
    clearTimeout(timer)
  }
  if (res.status === 429) throw new Error(tooMany ?? 'Too many attempts. Please wait a minute and try again.')
  if (res.status === 413) throw new Error('The pictures are too large. Use smaller pictures (5 MB each).')
  let body = null
  try { body = await res.json() } catch { /* not JSON */ }
  if (!res.ok || !body?.success) throw new Error(body?.message || notReached)
  return body.data
}

export const orderApi = {
  /** Full AWB + last 6 characters of the order id. */
  check: (awb, orderIdLast6) =>
    call(`/${encodeURIComponent(companyCode)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ awb, orderIdLast6 }),
    }),

  /** The order a share link names. */
  shared: (token) =>
    call(`/share/${encodeURIComponent(token)}`, { method: 'GET' }, { notReached: 'The service could not be reached. Please try again.' }),

  /** Multipart: the pictures travel as files. Returns the reference the customer can quote. */
  async sendFeedback({ awb, orderIdLast6, message, phone, email, files }) {
    const form = new FormData()
    form.append('awb', awb)
    form.append('orderIdLast6', orderIdLast6)
    form.append('message', message)
    if (phone.trim()) form.append('phone', phone.trim())
    if (email.trim()) form.append('email', email.trim())
    for (const f of files) form.append('files', f)
    const data = await call(`/${encodeURIComponent(companyCode)}/feedback`, { method: 'POST', body: form }, {
      timeout: 120_000,
      tooMany: 'You have sent several messages already. Please wait a while and try again.',
    })
    return data.reference
  },

  /** "Contact us": the same as feedback, with no order proof (for a customer who cannot open the order). `reference` = the AWB or order id they tried (optional). */
  async sendContact({ message, phone, email, reference, files }) {
    const form = new FormData()
    form.append('message', message)
    if (phone.trim()) form.append('phone', phone.trim())
    if (email.trim()) form.append('email', email.trim())
    if (reference.trim()) form.append('reference', reference.trim())
    for (const f of files) form.append('files', f)
    const data = await call(`/${encodeURIComponent(companyCode)}/contact`, { method: 'POST', body: form }, {
      timeout: 120_000,
      tooMany: 'You have sent several messages already. Please wait a while and try again.',
    })
    return data.reference
  },

  /** What a <video> tag plays (the key is in the address; it is signed and expires). */
  videoUrl: (token) => `${BASE}/video/${encodeURIComponent(token)}`,
}
