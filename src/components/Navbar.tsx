import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { NAV_SECTIONS, SITE } from '../data/site'
import { useActiveSection } from '../hooks/useActiveSection'
import { cn } from '../lib/utils'

/**
 * Fixed, blurred navigation with a scroll-progress hairline and an active
 * section indicator. Below `lg` it collapses into a full-height drawer.
 */
export function Navbar() {
  const active = useActiveSection()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 180, damping: 30, restDelta: 0.001 })

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Lock the page behind the mobile drawer and close it on Escape.
  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    // The blur lives on an inner bar: a backdrop-filter on the header itself
    // would become the containing block for the fixed mobile drawer.
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={cn(
          'transition-colors duration-300',
          scrolled ? 'border-b border-white/[0.07] bg-ink-950/75' : 'border-b border-transparent bg-ink-950/30',
          'backdrop-blur-xl backdrop-saturate-150',
        )}
      >
        <nav
          aria-label="Primary"
          className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 sm:h-18 sm:px-8"
        >
          <a
            href="#home"
            className="group flex items-center gap-3 rounded-lg"
            aria-label={`${SITE.name} — back to top`}
          >
            <img
              src={SITE.logo}
              alt=""
              width={512}
              height={490}
              decoding="async"
              className="h-7 w-auto object-contain transition-transform duration-300 group-hover:scale-105 sm:ml-[7px] sm:h-[25px] sm:-translate-y-[2.5px]"
            />
            <span className="hidden font-display text-sm font-medium tracking-tight text-paper sm:inline">
              {SITE.name}
            </span>
          </a>

          {/* Desktop links */}
          <ul className="hidden items-center gap-1 lg:flex">
            {NAV_SECTIONS.map((section) => {
              const isActive = active === section.id
              return (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    aria-current={isActive ? 'true' : undefined}
                    className={cn(
                      'relative rounded-full px-3.5 py-2 text-sm transition-colors',
                      isActive ? 'text-paper' : 'text-muted hover:text-paper',
                    )}
                  >
                    {isActive ? (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 -z-10 rounded-full border border-white/10 bg-white/[0.06]"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      />
                    ) : null}
                    {section.label}
                  </a>
                </li>
              )
            })}
          </ul>

          <div className="flex items-center gap-2">
            <a
              href="#contact"
              className="hidden rounded-full border border-white/12 bg-white/[0.03] px-4 py-2 text-sm text-paper transition-all duration-300 hover:border-accent/60 hover:bg-accent/10 hover:text-accent lg:inline-flex"
            >
              Let’s talk
            </a>

            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/[0.03] text-paper transition-colors hover:border-accent/60 hover:text-accent lg:hidden"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>

        {/* Scroll progress hairline */}
        <motion.div
          aria-hidden="true"
          className="h-[2px] w-full origin-left bg-gradient-to-r from-accent/40 via-accent to-accent/40"
          style={{ scaleX: progress }}
        />
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto border-t border-white/[0.07] bg-ink-950/95 backdrop-blur-2xl sm:top-18 lg:hidden"
          >
            <ul className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-5 py-8 sm:px-8">
              {NAV_SECTIONS.map((section, index) => (
                <motion.li
                  key={section.id}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, delay: 0.04 * index }}
                >
                  <a
                    href={`#${section.id}`}
                    onClick={() => setOpen(false)}
                    aria-current={active === section.id ? 'true' : undefined}
                    className={cn(
                      'flex items-baseline gap-4 rounded-2xl px-3 py-3 font-display text-2xl tracking-tight transition-colors sm:text-3xl',
                      active === section.id ? 'text-accent' : 'text-paper hover:text-accent',
                    )}
                  >
                    <span className="font-mono text-xs text-faint">{String(index + 1).padStart(2, '0')}</span>
                    {section.label}
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  )
}
