import { MotionConfig } from 'framer-motion'
import { Analytics } from '@vercel/analytics/react'
import { SECTIONS } from './data/site'
import { SECTION_REGISTRY } from './sections/registry'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import { CustomCursor } from './components/CustomCursor'

/**
 * Single-page portfolio. The page renders every enabled section that has a
 * registered component, in the order listed in `src/data/site.ts` — so the
 * structure is data-driven and a new section needs no layout changes.
 */
export default function App() {
  const sections = SECTIONS.filter((section) => section.enabled && SECTION_REGISTRY[section.id])

  return (
    // reducedMotion="user" makes every Framer animation respect the OS setting.
    <MotionConfig reducedMotion="user">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <div aria-hidden="true" className="grain pointer-events-none fixed inset-0 z-[60] opacity-[0.035]" />
      <CustomCursor />

      <Navbar />

      <main id="main-content" className="relative">
        {sections.map((section) => {
          const Component = SECTION_REGISTRY[section.id]
          return Component ? <Component key={section.id} /> : null
        })}
      </main>

      <Footer />
      <Analytics />
    </MotionConfig>
  )
}
