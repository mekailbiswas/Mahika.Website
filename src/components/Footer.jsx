import { assets } from '../content/assetManifest'
import { site, footer, contact } from '../content/siteContent'
import Image from './Image'

/** `base` is '/' on the pages that are not the home page, so the section links lead back to it. */
export default function Footer({ items, base = '' }) {
  const legal = [
    footer.privacyUrl && ['Privacy Policy', footer.privacyUrl],
    footer.termsUrl && ['Terms & Conditions', footer.termsUrl],
  ].filter(Boolean)
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <Image asset={assets.logoFooter} className="site-footer__logo" />
        <div className="site-footer__cols">
          {(items.length > 1 || legal.length > 0) && (
            <nav aria-label="Footer">
              <ul className="plain-list">
                {items.map((it) => (
                  <li key={it.id}><a href={`${base}#${it.id}`}>{it.label}</a></li>
                ))}
                {legal.map(([l, u]) => (
                  <li key={u}><a href={u}>{l}</a></li>
                ))}
              </ul>
            </nav>
          )}
          <address>
            {(contact.address ?? []).map((line) => <div key={line}>{line}</div>)}
            <a href={site.canonical}>{site.domain}</a>
          </address>
        </div>
        <p className="site-footer__copy">© {site.copyrightYear} {site.brand}. All rights reserved.</p>
      </div>
    </footer>
  )
}
