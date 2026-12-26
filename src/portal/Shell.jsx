import { useEffect } from 'react'
import { site } from '../content/siteContent'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { navItems } from '../components/sectionList'

/** A page for people, never for search engines or link previews; the title says what it is. */
export function usePrivatePage(title) {
  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    const previous = document.title
    document.title = `${title} · ${site.brand}`
    return () => {
      meta.remove()
      document.title = previous
    }
  }, [title])
}

/** The MAHIKA frame of both order pages: site header and menu, a green band with the title (and `aside`, the search form), the page, the footer. */
export default function Shell({ title, intro, aside, children }) {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header items={navItems} base="/" />
      <main id="main" className="portal">
        <div className="portal-band">
          <div className="container portal-band__inner">
            <div className="portal-band__text">
              <h1 className="portal__title">{title}</h1>
              {intro && <p className="portal__intro">{intro}</p>}
            </div>
            {aside && <div className="portal-band__aside">{aside}</div>}
          </div>
        </div>
        <div className="container portal__inner">{children}</div>
      </main>
      <Footer items={navItems} base="/" />
    </>
  )
}

export function Notice({ tone = 'info', title, children, role }) {
  return (
    <div className={`portal-notice portal-notice--${tone}`} role={role}>
      {title && <p className="portal-notice__title">{title}</p>}
      {children && <p>{children}</p>}
    </div>
  )
}

export function Busy({ text = 'Looking up your order…' }) {
  return (
    <div className="portal-empty" role="status">
      <span className="portal-spinner" aria-hidden="true" />
      <p className="portal-empty__title">{text}</p>
      <p className="small">This takes a moment.</p>
    </div>
  )
}
