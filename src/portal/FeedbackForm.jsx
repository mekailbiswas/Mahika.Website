import { useEffect, useMemo, useRef, useState } from 'react'
import { orderApi } from './api'
import { emailProblem, phoneProblem } from './format'

const MAX_MESSAGE = 2000
const MAX_PICTURES = 3
const MAX_PICTURE_BYTES = 5 * 1024 * 1024
const PICTURE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

/**
 * "Give feedback": a message, a phone number and / or an e-mail address (at least one), and up to 3 pictures. It is shown only after a lookup with the
 * AWB and the order id ending, which are sent again so the server proves the sender holds the label. Problems are shown as you type.
 * With `contact` it is the "Contact us" form: no order proof is sent (for a customer who cannot open the order) and an optional box takes the AWB or order id they tried.
 */
export default function FeedbackForm({ awb = '', orderIdLast6 = '', contact = false, onClose }) {
  const [typed, setTyped] = useState('')
  const [message, setMessage] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [files, setFiles] = useState([])
  const [fileError, setFileError] = useState(null)
  const [touched, setTouched] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [reference, setReference] = useState(null)
  const input = useRef(null)

  const previews = useMemo(() => files.map((f) => ({ file: f, url: URL.createObjectURL(f) })), [files])
  useEffect(() => () => previews.forEach((p) => URL.revokeObjectURL(p.url)), [previews])

  const phoneErr = phoneProblem(phone)
  const emailErr = emailProblem(email)
  const contactErr = !phone.trim() && !email.trim() ? 'Give a phone number or an e-mail address, so we can answer you.' : null
  const messageErr = message.trim() ? null : 'Write your message.'
  const invalid = !!(phoneErr || emailErr || contactErr || messageErr)

  function pick(list) {
    setFileError(null)
    if (!list) return
    const next = [...files]
    for (const f of Array.from(list)) {
      if (!PICTURE_TYPES.includes(f.type)) return setFileError(`"${f.name}" is not a JPEG, PNG or WebP picture.`)
      if (f.size > MAX_PICTURE_BYTES) return setFileError(`"${f.name}" is larger than 5 MB.`)
      if (next.length >= MAX_PICTURES) return setFileError(`You can attach up to ${MAX_PICTURES} pictures.`)
      next.push(f)
    }
    setFiles(next)
    if (input.current) input.current.value = ''
  }

  async function submit(e) {
    e.preventDefault()
    setTouched(true)
    setError(null)
    if (invalid) return
    setBusy(true)
    try {
      setReference(contact
        ? await orderApi.sendContact({ message: message.trim(), phone, email, reference: typed, files })
        : await orderApi.sendFeedback({ awb, orderIdLast6, message: message.trim(), phone, email, files }))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Your message could not be sent. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  if (reference) {
    return (
      <section className="portal-notice portal-notice--ok" aria-live="polite">
        <p className="portal-notice__title">Thank you. We have received your message.</p>
        <p>We will answer you by {email.trim() ? 'e-mail' : 'phone'}. Your reference is <strong className="mono">{reference}</strong>.</p>
        <button type="button" className="portal-btn portal-btn--ghost" onClick={onClose}>Close</button>
      </section>
    )
  }

  return (
    <form onSubmit={submit} className="portal-card feedback" noValidate data-testid={contact ? 'contact-form' : 'feedback-form'}>
      <div className="feedback__head">
        <div>
          <h2 className="order-card__h">{contact ? 'Contact us' : 'Give feedback'}</h2>
          <p className="small">{contact ? 'Cannot find your order, or have a question? Write to us and we will answer you.' : 'Tell us about your order or ask us a question. We will answer you.'}</p>
        </div>
        <button type="button" className="portal-btn portal-btn--ghost" onClick={onClose} aria-label={contact ? 'Close contact form' : 'Close feedback form'}>✕</button>
      </div>

      <div className="field">
        <label htmlFor="fb-message">Your message</label>
        <textarea id="fb-message" rows={5} value={message} maxLength={MAX_MESSAGE} onChange={(e) => setMessage(e.target.value)} aria-invalid={touched && !!messageErr} />
        <div className="field__row small">
          <span className="field__err">{touched && messageErr}</span>
          <span>{message.length}/{MAX_MESSAGE}</span>
        </div>
      </div>

      {contact && (
        <div className="field">
          <label htmlFor="fb-ref">Tracking number (AWB) or order id <span className="small">(optional, if you have it)</span></label>
          <input id="fb-ref" value={typed} onChange={(e) => setTyped(e.target.value)} maxLength={100} autoComplete="off" placeholder="Whatever you tried" />
        </div>
      )}

      <fieldset className="field">
        <legend>How can we reach you? <span className="small">Phone or e-mail, at least one.</span></legend>
        <div className="field-grid">
          <div className="field">
            <label htmlFor="fb-phone">Phone number</label>
            <input id="fb-phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={30} placeholder="For example 98765 43210" value={phone} onChange={(e) => setPhone(e.target.value)} aria-invalid={!!phoneErr} />
            {phoneErr && <p className="field__err" role="alert">{phoneErr}</p>}
          </div>
          <div className="field">
            <label htmlFor="fb-email">E-mail</label>
            <input id="fb-email" type="email" autoComplete="email" maxLength={200} placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!emailErr} />
            {emailErr && <p className="field__err" role="alert">{emailErr}</p>}
          </div>
        </div>
        {touched && contactErr && <p className="field__err" role="alert">{contactErr}</p>}
      </fieldset>

      <div className="field">
        <label htmlFor="fb-files">Pictures <span className="small">(optional, up to {MAX_PICTURES}, JPEG, PNG or WebP, 5 MB each)</span></label>
        <input ref={input} id="fb-files" type="file" accept={PICTURE_TYPES.join(',')} multiple className="visually-hidden" onChange={(e) => pick(e.target.files)} />
        <div className="feedback__pics">
          {previews.map((p, i) => (
            <div key={p.url} className="feedback__pic">
              <img src={p.url} alt={p.file.name} />
              <button type="button" aria-label={`Remove ${p.file.name}`} onClick={() => setFiles(files.filter((_, j) => j !== i))}>✕</button>
            </div>
          ))}
          {files.length < MAX_PICTURES && (
            <button type="button" className="portal-btn portal-btn--ghost" onClick={() => input.current?.click()}>Add a picture</button>
          )}
        </div>
        {fileError && <p className="field__err" role="alert">{fileError}</p>}
      </div>

      {error && <p role="alert" className="portal-notice portal-notice--bad">{error}</p>}
      <button type="submit" className="portal-btn" disabled={busy || (touched && invalid)}>{busy ? 'Sending…' : 'Send'}</button>
    </form>
  )
}
