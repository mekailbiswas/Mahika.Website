import { useState } from 'react'
import { orderApi } from './api'
import { formatDateTime, videoLength } from './format'

const STATUS_TONE = {
  Processing: 'grey',
  Packed: 'blue',
  Shipped: 'indigo',
  Delivered: 'green',
  'Return received': 'amber',
  Cancelled: 'red',
}

/** The product's main picture, small. A picture that cannot load (an expired link) falls back to a plain box, never a broken image. */
function ItemPicture({ url, name }) {
  const [failed, setFailed] = useState(false)
  if (!url || failed) return <div className="order-item__pic order-item__pic--none" aria-hidden="true" />
  return <img className="order-item__pic" src={url} alt={name} loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
}

function Timeline({ order }) {
  const steps = [
    { label: 'Ordered', on: order.orderedOn },
    { label: 'Packed', on: order.packedOn },
    { label: 'Shipped', on: order.shippedOn },
    { label: 'Delivered', on: order.deliveredOn },
  ]
  if (order.returnReceivedOn) steps.push({ label: 'Return received', on: order.returnReceivedOn })
  return (
    <ol className="timeline">
      {steps.map((s) => (
        <li key={s.label} className={`timeline__step${s.on ? ' is-done' : ''}`}>
          <span className="timeline__dot" aria-hidden="true">{s.on ? '✓' : ''}</span>
          <span>
            <span className="timeline__label">{s.label}</span>
            {s.on && <span className="timeline__when">{formatDateTime(s.on)}</span>}
            {!s.on && <span className="visually-hidden"> – not yet</span>}
          </span>
        </li>
      ))}
    </ol>
  )
}

function Video({ v }) {
  return (
    <div className="proof-video">
      <p className="proof-video__title">
        <strong>{v.kind === 'Return' ? 'Return video' : 'Packing video'}</strong>
        <span className="small"> · {formatDateTime(v.recordedOn)}{videoLength(v.durationSec)}</span>
      </p>
      {!v.complete && <p className="small proof-video__warn">This recording was stopped early.</p>}
      <video src={orderApi.videoUrl(v.token)} controls controlsList="nodownload noremoteplayback" disablePictureInPicture onContextMenu={(e) => e.preventDefault()} preload="metadata" playsInline />
    </div>
  )
}

const MARKET_MARK = {
  AMAZON: { letter: 'a', className: 'market-mark--amazon' },
  FLIPKART: { letter: 'F', className: 'market-mark--flipkart' },
  MEESHO: { letter: 'M', className: 'market-mark--meesho' },
}

/** "Shop more with us": the marketplace mark and the store address set in COMMERZA on the order's seller account. Nothing without an https address. */
function MoreShopping({ order }) {
  const url = (order.landingUrl || '').trim()
  if (!/^https:\/\//i.test(url)) return null
  const mark = MARKET_MARK[(order.marketplaceCode || '').toUpperCase()]
  return (
    <section className="more-shopping" data-testid="more-shopping">
      <span className={`market-mark ${mark ? mark.className : ''}`} aria-hidden="true">{mark ? mark.letter : (order.marketplaceName || '?').slice(0, 1)}</span>
      <div className="more-shopping__text">
        <p className="more-shopping__title">Want to shop more?</p>
        <p className="small">Visit our store on {order.marketplaceName}.</p>
      </div>
      <a className="portal-btn" href={url} target="_blank" rel="noopener noreferrer">Visit our {order.marketplaceName} store</a>
    </section>
  )
}

export default function OrderCard({ order }) {
  const tone = STATUS_TONE[order.status] ?? 'grey'
  return (
    <article className="order-card">
      <div className="order-card__head">
        <div>
          <p className="order-card__k">Order id</p>
          <p className="order-card__id">{order.displayOrderId}</p>
        </div>
        <span className={`order-status order-status--${tone}`}>{order.status}</span>
      </div>

      <div className="order-card__body">
        <dl className="order-facts">
          <div><dt>Tracking number (AWB)</dt><dd className="mono">{order.awb ?? '—'}</dd></div>
          <div><dt>Courier</dt><dd>{order.carrier ?? '—'}</dd></div>
          <div><dt>Sold on</dt><dd>{order.marketplaceName}</dd></div>
          {order.customerName && <div><dt>Customer</dt><dd>{order.customerName}</dd></div>}
        </dl>

        <section>
          <h2 className="order-card__h">Progress</h2>
          <Timeline order={order} />
        </section>

        {order.lines.length > 0 && (
          <section>
            <h2 className="order-card__h">Items</h2>
            <ul className="order-items">
              {order.lines.map((l, i) => (
                <li key={i} className="order-item">
                  <ItemPicture url={l.imageUrl} name={l.productName} />
                  <div className="order-item__text">
                    <p className="order-item__name">{l.productName}</p>
                    {(l.marketplaceSku || l.hsnCode) && (
                      <p className="small order-item__codes">
                        {l.marketplaceSku && <span>SKU: <span className="mono">{l.marketplaceSku}</span></span>}
                        {l.hsnCode && <span>HSN: <span className="mono">{l.hsnCode}</span></span>}
                      </p>
                    )}
                  </div>
                  <span className="order-item__qty">× {l.quantity}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {order.videos.length > 0 && (
          <section>
            <h2 className="order-card__h">Proof videos</h2>
            <div className="proof-videos">
              {[...order.videos].sort((a, b) => (a.kind === b.kind ? 0 : a.kind === 'Packing' ? -1 : 1)).map((v) => <Video key={v.token} v={v} />)}
            </div>
          </section>
        )}

        <MoreShopping order={order} />
      </div>
    </article>
  )
}
