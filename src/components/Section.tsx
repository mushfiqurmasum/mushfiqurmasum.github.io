import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { EASE_OUT } from '../lib/motion'
import { cn } from '../lib/utils'

interface RevealProps {
  children: ReactNode
  /** Seconds to wait before the reveal starts. */
  delay?: number
  /** Distance in px the element travels up into place. */
  y?: number
  className?: string
}

/**
 * Fade-and-rise reveal triggered once when the element enters the viewport.
 * Under `prefers-reduced-motion` only the opacity fades — nothing moves.
 */
export function Reveal({ children, delay = 0, y = 24, className }: RevealProps) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: reduceMotion ? 0 : y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.7, delay, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  )
}

interface SectionProps {
  id: string
  /** Two-digit index shown in the section header, e.g. "01". */
  index: string
  eyebrow: string
  title: ReactNode
  description?: string
  children: ReactNode
  className?: string
  /** Optional element rendered on the right of the header (filters, links…). */
  aside?: ReactNode
}

/**
 * Standard section shell: consistent vertical rhythm, container width and
 * the numbered header. Every content section uses this, which is what makes a
 * future section (Services, Case Notes) a drop-in addition.
 */
export function Section({ id, index, eyebrow, title, description, children, className, aside }: SectionProps) {
  return (
    // `scroll-padding-top` on <html> keeps anchored sections clear of the fixed nav.
    <section id={id} aria-labelledby={`${id}-heading`} className={cn('relative py-20 sm:py-28 lg:py-32', className)}>
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <SectionHeader
          index={index}
          eyebrow={eyebrow}
          title={title}
          description={description}
          headingId={`${id}-heading`}
          aside={aside}
        />
        {children}
      </div>
    </section>
  )
}

interface SectionHeaderProps {
  index: string
  eyebrow: string
  title: ReactNode
  description?: string
  headingId?: string
  aside?: ReactNode
}

export function SectionHeader({ index, eyebrow, title, description, headingId, aside }: SectionHeaderProps) {
  return (
    <div className="mb-12 sm:mb-16">
      <Reveal>
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs tracking-[0.2em] text-accent">{index}</span>
          <span className="h-px w-8 bg-accent/40" aria-hidden="true" />
          <span className="font-mono text-xs tracking-[0.22em] text-muted uppercase">{eyebrow}</span>
        </div>
      </Reveal>

      <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <Reveal delay={0.06} className="max-w-2xl">
          <h2
            id={headingId}
            className="text-3xl leading-[1.08] font-medium tracking-tight text-paper sm:text-4xl lg:text-5xl"
          >
            {title}
          </h2>
          {description ? <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">{description}</p> : null}
        </Reveal>
        {aside ? (
          <Reveal delay={0.12} className="shrink-0">
            {aside}
          </Reveal>
        ) : null}
      </div>
    </div>
  )
}
