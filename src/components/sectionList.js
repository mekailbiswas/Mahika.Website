import { About, Vision, Offer, Why, Contact, sectionHasContent } from './Sections'

// Page order. A section (and its nav entry) appears only when approved content exists.
const SECTIONS = [
  { id: 'offer', label: 'What We Offer', Component: Offer, ok: sectionHasContent.offer },
  { id: 'why', label: 'Why MAHIKA', Component: Why, ok: sectionHasContent.why },
  { id: 'about', label: 'About', Component: About, ok: sectionHasContent.about },
  { id: 'vision', label: 'Vision', Component: Vision, ok: sectionHasContent.vision },
  { id: 'contact', label: 'Contact', Component: Contact, ok: sectionHasContent.contact },
]

export const visibleSections = SECTIONS.filter((s) => s.ok())
export const navItems = [{ id: 'home', label: 'Home' }, ...visibleSections.map(({ id, label }) => ({ id, label }))]
