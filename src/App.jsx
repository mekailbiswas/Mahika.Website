import Header from './components/Header'
import Hero from './components/Hero'
import Footer from './components/Footer'
import { visibleSections, navItems } from './components/sectionList'
import { useActiveSection } from './hooks/useActiveSection'

export default function App() {
  const active = useActiveSection(navItems.map((n) => n.id))
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header items={navItems} active={active} />
      <main id="main">
        <Hero />
        {visibleSections.map(({ id, Component }) => (
          <Component key={id} />
        ))}
      </main>
      <Footer items={navItems} />
    </>
  )
}
