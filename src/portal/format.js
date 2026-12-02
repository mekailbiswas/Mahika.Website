const dateTime = new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

export function formatDateTime(value) {
  if (!value) return ''
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? '' : dateTime.format(d)
}

export const videoLength = (s) => (s == null ? '' : ` (${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')})`)

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** The phone as the server reads it: 7 to 15 digits, with spaces, dashes, brackets, dots and one leading + around them. */
export function phoneProblem(phone) {
  const t = phone.trim()
  if (!t) return null
  const digits = t.replace(/\D/g, '')
  if (/[^\d\s\-().+]/.test(t) || t.lastIndexOf('+') > 0 || (t.match(/\+/g) ?? []).length > 1 || digits.length < 7 || digits.length > 15) {
    return 'Enter a valid phone number (7 to 15 digits).'
  }
  return null
}

export function emailProblem(email) {
  const t = email.trim()
  if (!t) return null
  return EMAIL.test(t) && t.length <= 200 ? null : 'Enter a valid e-mail address.'
}
