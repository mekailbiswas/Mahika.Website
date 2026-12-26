import { useEffect, useRef, useState } from 'react'
import { orderApi, portalConfigured } from './api'
import FeedbackForm from './FeedbackForm'
import OrderCard from './OrderCard'
import Shell, { Busy, Notice, usePrivatePage } from './Shell'

/**
 * /view-order: the customer types the full AWB from the shipping label and the last 6 characters of the order id (the AWB can arrive in the link:
 * ?awb=...). The same proof the server asks for everywhere, so only the person holding the label sees the order.
 */
export default function ViewOrderPage() {
  usePrivatePage('View your order')
  const [awb, setAwb] = useState(() => new URLSearchParams(window.location.search).get('awb') ?? '')
  const [last6, setLast6] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [result, setResult] = useState(null)
  // what the successful lookup was made with: "Give feedback" sends the same proof again, whatever is typed in the boxes afterwards
  const [proof, setProof] = useState(null)
  const [feedbackOpen, setFeedbackOpen] = useState(false)
  // "Contact us": for a visitor who cannot open the order, so no proof is needed
  const [contactOpen, setContactOpen] = useState(false)

  // the form sits in the band above, so bring the answer into view
  const resultRef = useRef(null)
  useEffect(() => {
    if (result) resultRef.current?.scrollIntoView({ block: 'start' })
  }, [result])

  async function submit(e) {
    e.preventDefault()
    setError(null)
    setResult(null)
    setProof(null)
    setFeedbackOpen(false)
    setContactOpen(false)
    if (!awb.trim()) return setError('Enter the tracking number (AWB) from the shipping label.')
    if (last6.trim().length < 6) return setError('Enter the last 6 characters of your order id.')
    setBusy(true)
    try {
      const found = await orderApi.check(awb.trim(), last6.trim())
      setProof({ awb: awb.trim(), last6: last6.trim() })
      setResult(found)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Shell
      title="View your order"
      intro="See when your order was packed and shipped, and watch the packing and return proof videos."
      aside={portalConfigured && (
          <form onSubmit={submit} className="portal-card portal-form" noValidate>
            <div className="field">
              <label htmlFor="vo-awb">Tracking number (AWB)</label>
              <input id="vo-awb" value={awb} onChange={(e) => setAwb(e.target.value)} maxLength={60} autoComplete="off" autoCapitalize="characters" placeholder="From the shipping label" />
            </div>
            <div className="field">
              <label htmlFor="vo-last6">Last 6 characters of the order id</label>
              <input id="vo-last6" value={last6} onChange={(e) => setLast6(e.target.value)} maxLength={40} autoComplete="off" autoCapitalize="characters" placeholder="For example 823872" />
              <p className="small">Take the last 6 digits of the order id; leave out an ending like _1.</p>
            </div>
            {error && <p role="alert" className="portal-notice portal-notice--bad">{error}</p>}
            <button type="submit" className="portal-btn" disabled={busy}>{busy ? 'Checking…' : 'Check order'}</button>
            <p className="small portal-form__note">Both numbers are needed so only the person holding the label can see the order.</p>
          </form>
      )}
    >
      {!portalConfigured ? (
        <Notice tone="bad" title="This service is not available right now." role="alert">Please try again later.</Notice>
      ) : (
          <div className="portal-result" ref={resultRef} aria-live="polite">
            {busy ? (
              <Busy />
            ) : result ? (
              <div className="portal-stack">
                <p className="small">Order from <strong>{result.companyName}</strong></p>
                {result.orders.map((o) => <OrderCard key={o.displayOrderId + (o.awb ?? '')} order={o} />)}
                {/* only after a lookup with the AWB and the order id ending (never on a share link), and while the company has it on */}
                {result.feedbackEnabled && proof && (
                  feedbackOpen ? (
                    <FeedbackForm awb={proof.awb} orderIdLast6={proof.last6} onClose={() => setFeedbackOpen(false)} />
                  ) : (
                    <div className="portal-card feedback-offer">
                      <p>Something wrong with your order, or a question?</p>
                      <button type="button" className="portal-btn portal-btn--ghost" onClick={() => setFeedbackOpen(true)}>Give feedback</button>
                    </div>
                  )
                )}
              </div>
            ) : contactOpen ? (
              <FeedbackForm contact onClose={() => setContactOpen(false)} />
            ) : (
              <div className="portal-empty">
                <p className="portal-empty__title">Your order details will appear here</p>
                <p className="small">Enter the tracking number (AWB) and the last 6 characters of your order id to see when it was packed and shipped, and to watch the proof videos.</p>
                <p className="small portal-empty__contact">Cannot open your order? <button type="button" className="link-button" onClick={() => setContactOpen(true)}>Contact us</button></p>
              </div>
            )}
          </div>
      )}
    </Shell>
  )
}
