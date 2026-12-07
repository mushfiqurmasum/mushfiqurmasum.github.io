import { ArrowUp } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { SITE } from '../data/site'
import { SocialLinks } from './SocialLinks'
import { currentYear } from '../lib/utils'

/** Footer with copyright, social icons and a back-to-top button. */
export function Footer() {
  const reduceMotion = useReducedMotion()

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  return (
    <footer className="border-t border-white/[0.06] bg-ink-950">
      <motion.div
        initial={{ opacity: 0, y: reduceMotion ? 0 : 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 py-12 sm:px-8 md:flex-row md:items-center md:justify-between"
      >
        <div>
          <a
            href="#home"
            className="font-display text-lg font-medium tracking-tight text-paper transition-colors hover:text-accent"
          >
            {SITE.name}
          </a>
          <p className="mt-1 font-serif text-lg text-muted italic">{SITE.tagline}</p>
          <p className="mt-4 font-mono text-[11px] tracking-[0.12em] text-faint uppercase">
            © {currentYear()} {SITE.name}. All rights reserved.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <SocialLinks className="flex items-center gap-2.5" />
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="group flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-accent/40 bg-accent/10 text-accent transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent hover:text-[#04201d]"
          >
            <ArrowUp className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </motion.div>
    </footer>
  )
}
