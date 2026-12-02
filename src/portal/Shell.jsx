import { useEffect } from 'react'
import { assets } from '../content/assetManifest'
import { site } from '../content/siteContent'
import Image from '../components/Image'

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

/** The MAHIKA frame of both order pages: the site header with the logo, a title, the page, and the site footer line. */
export default function Shell({ title, intro, children }) {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header portal-header">
        <div className="site-header__inner">
          <a href="/" className="site-header__logo" aria-label="MAHIKA – home">
            <Image asset={assets.logoHorizontal} eager alt="MAHIKA" />
          </a>
        </div>
      </header>
      <main id="main" className="portal">
        <div className="container portal__inner">
          <h1 className="portal__title">{title}</h1>
          {intro && <p className="portal__intro">{intro}</p>}
          {children}
        </div>
      </main>
      <footer className="site-footer portal-footer">
        <div className="container site-footer__inner">
          <p><a href="/">{site.domain}</a></p>
          <p className="small">© {site.copyrightYear} {site.brand}. {site.tagline}</p>
        </div>
      </footer>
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
