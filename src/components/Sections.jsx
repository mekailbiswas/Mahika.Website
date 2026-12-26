import { about, vision, offer, why, contact } from '../content/siteContent'
import Section from './Section'

const has = (v) => (Array.isArray(v) ? v.length > 0 : Boolean(v))

export const sectionHasContent = {
  about: () => has(about.intro) || has(about.story),
  vision: () => has(vision.mission) || has(vision.vision) || has(vision.purpose) || has(vision.values),
  offer: () => has(offer.categories),
  why: () => has(why.commitments),
  contact: () =>
    [contact.legalName, contact.gstin, contact.address, contact.phone, contact.whatsapp, contact.email, contact.hours].some(has) ||
    has(contact.social),
}

export function Offer() {
  return (
    <Section id="offer" label="What we offer" title={offer.heading}>
      <ul className="cards plain-list">
        {offer.categories.map((c, i) => (
          <li key={c.title} className="card">
            <div className="card__media">
              {c.image ? (
                <img src={c.image.src} alt={c.image.alt} width={c.image.w} height={c.image.h} loading="lazy" decoding="async" />
              ) : (
                <span className="card__index" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              )}
            </div>
            <h3>{c.title}</h3>
            {c.text && <p>{c.text}</p>}
          </li>
        ))}
      </ul>
    </Section>
  )
}

export function Why() {
  return (
    <Section id="why" label="Why choose MAHIKA" title={why.heading} className="section--white" innerClassName="split">
      <dl className="rows">
        {why.commitments.map((c) => (
          <div key={c.title} className="rows__row">
            <dt>{c.title}</dt>
            <dd>{c.text}</dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}

export function About() {
  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <div className="container about">
        {about.image && (
          <div className="about__visual">
            <img src={about.image.src} alt={about.image.alt} width={about.image.w} height={about.image.h} loading="lazy" decoding="async" />
          </div>
        )}
        <div className="about__text">
          <h2 id="about-title" className="section__title">{about.heading}</h2>
          {about.intro && <p className="lead">{about.intro}</p>}
          {about.story.map((p, i) => <p key={i}>{p}</p>)}
          {about.founder && (
            <div className="founder">
              <p className="founder__name">{about.founder.name}</p>
              <p className="founder__role">{about.founder.role}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export function Vision() {
  return (
    <Section id="vision" label="Our vision and motive" title={vision.heading} className="section--white vision">
      {vision.purpose && <p className="lead">{vision.purpose}</p>}
      <div className="ruled ruled--2">
        {vision.mission && (
          <div>
            <h3>Mission</h3>
            <p>{vision.mission}</p>
          </div>
        )}
        {vision.vision && (
          <div>
            <h3>Vision</h3>
            <p>{vision.vision}</p>
          </div>
        )}
      </div>
      {vision.values.length > 0 && (
        <ul className="ruled ruled--3 plain-list">
          {vision.values.map((v) => (
            <li key={v.title}>
              <h3>{v.title}</h3>
              {v.text && <p>{v.text}</p>}
            </li>
          ))}
        </ul>
      )}
    </Section>
  )
}

export function Contact() {
  const rows = [
    contact.legalName && ['Business name', contact.legalName],
    contact.gstin && ['GSTIN', contact.gstin],
    contact.hours && ['Hours', contact.hours],
  ].filter(Boolean)
  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <div className="container contact__inner">
        <h2 id="contact-title" className="section__title">{contact.heading}</h2>
        <div className="contact__actions">
          {contact.phone && <a className="btn" href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}>Call {contact.phone}</a>}
          {contact.email && <a className={contact.phone ? 'btn btn--outline' : 'btn'} href={`mailto:${contact.email}`}>{contact.email}</a>}
          {contact.whatsapp && <a className="btn btn--outline" href={contact.whatsapp} rel="noopener noreferrer" target="_blank">Message us on WhatsApp</a>}
          {contact.social.map((s) => (
            <a key={s.url} className="btn btn--outline" href={s.url} rel="noopener noreferrer" target="_blank">{s.label}</a>
          ))}
        </div>
        {rows.length > 0 && (
          <dl className="rows">
            {rows.map(([k, v]) => (
              <div key={k} className="rows__row">
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  )
}
