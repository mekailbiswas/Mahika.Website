import { useState } from 'react'
import { assets } from '../content/assetManifest'
import Image from './Image'

/** `base` is '/' on the pages that are not the home page, so the section links lead back to it. */
export default function Header({ items, active, base = '' }) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <a href={base || '#home'} className="site-header__logo" aria-label="MAHIKA – home" onClick={close}>
          <Image asset={assets.logoHeader} eager alt="MAHIKA" />
        </a>
        {items.length > 1 && (
          <>
            <button
              type="button"
              className="nav-toggle"
              aria-expanded={open}
              aria-controls="primary-nav"
              onClick={() => setOpen((o) => !o)}
            >
              <span className="visually-hidden">{open ? 'Close menu' : 'Open menu'}</span>
              <span aria-hidden="true" className="nav-toggle__bars" />
            </button>
            <nav id="primary-nav" aria-label="Primary" className={`nav ${open ? 'is-open' : ''}`}>
              <ul>
                {items.map((it) => (
                  <li key={it.id}>
                    <a href={`${base}#${it.id}`} aria-current={active === it.id ? 'true' : undefined} onClick={close}>
                      {it.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </>
        )}
      </div>
    </header>
  )
}
