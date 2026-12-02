import { useEffect, useState } from 'react'
import { orderApi, portalConfigured } from './api'
import OrderCard from './OrderCard'
import Shell, { Busy, Notice, usePrivatePage } from './Shell'

/** The code of a share link: /share/<code>. IIS answers every /share/... with this page; the code is read from the address. */
function tokenFromPath() {
  const m = window.location.pathname.match(/^\/share\/([^/]+)/)
  if (!m) return ''
  try { return decodeURIComponent(m[1]) } catch { return '' }
}

/**
 * A "Share order details" link. The code names the order, so nothing is typed and the order opens straight away. A changed, expired or switched-off
 * link says so in plain words (the server answers the same for every kind of problem). Feedback is never offered here: a link holder has not proved
 * they hold the label, so it points to /view-order instead.
 */
export default function SharePage() {
  usePrivatePage('Your order')
  const [token] = useState(tokenFromPath)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!portalConfigured || !token) return undefined
    let cancelled = false
    orderApi
      .shared(token)
      .then((r) => !cancelled && setResult(r))
      .catch((err) => !cancelled && setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.'))
    return () => { cancelled = true }
  }, [token])

  const dead = !portalConfigured ? 'unavailable' : !token || error ? 'bad-link' : null

  return (
    <Shell title="Your order" intro="This order was shared with you. Anyone with this link can see it; it stops working by itself after a few days, so ask the sender for a new link if you need it again.">
      {dead === 'unavailable' ? (
        <Notice tone="bad" title="This service is not available right now." role="alert">Please try again later.</Notice>
      ) : dead ? (
        <div className="portal-empty" role="alert">
          <p className="portal-empty__title">This link does not open an order</p>
          <p className="small">It may have expired (links last 15 days) or been changed. Ask the person who sent it for a new link.</p>
        </div>
      ) : result ? (
        <div className="portal-stack">
          <p className="small">Order from <strong>{result.companyName}</strong></p>
          {result.orders.map((o) => <OrderCard key={o.displayOrderId + (o.awb ?? '')} order={o} />)}
          <div className="portal-card feedback-offer">
            <p>Something wrong with your order, or a question? Use the tracking number from your shipping label to send us feedback.</p>
            <a className="portal-btn portal-btn--ghost" href="/view-order">Go to View your order</a>
          </div>
        </div>
      ) : (
        <Busy text="Opening your order…" />
      )}
    </Shell>
  )
}
