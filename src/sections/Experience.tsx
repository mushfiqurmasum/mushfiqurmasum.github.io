import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { Briefcase, GraduationCap } from 'lucide-react'
import { EDUCATION, EXPERIENCE, type TimelineEntry } from '../data/experience'
import { Reveal, Section } from '../components/Section'
import { cn } from '../lib/utils'

interface TimelineProps {
  title: string
  icon: typeof Briefcase
  entries: TimelineEntry[]
}

/** Vertical timeline whose spine draws itself as the column scrolls by. */
function Timeline({ title, icon: Icon, entries }: TimelineProps) {
  const columnRef = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: columnRef, offset: ['start 75%', 'end 65%'] })
  const spineScale = useTransform(scrollYProgress, [0, 1], [0, 1])

  return (
    <div>
      <Reveal className="mb-8 flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
          <Icon className="h-4 w-4" />
        </span>
        <h3 className="font-display text-xl font-medium tracking-tight text-paper">{title}</h3>
      </Reveal>

      <div ref={columnRef} className="relative pl-7 sm:pl-8">
        {/* Spine */}
        <div aria-hidden="true" className="absolute top-2 bottom-2 left-[5px] w-px bg-white/[0.08]" />
        <motion.div
          aria-hidden="true"
          className="absolute top-2 bottom-2 left-[5px] w-px origin-top bg-gradient-to-b from-accent via-accent/60 to-transparent"
          style={reduceMotion ? { scaleY: 1 } : { scaleY: spineScale }}
        />

        <ol className="space-y-9">
          {entries.map((entry, index) => (
            <motion.li
              key={entry.id}
              initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, delay: 0.05 * index, ease: [0.22, 1, 0.36, 1] }}
              className="group relative"
            >
              {/* Marker */}
              <span
                aria-hidden="true"
                className={cn(
                  'absolute top-1.5 -left-7 flex h-[11px] w-[11px] items-center justify-center rounded-full border bg-ink-950 transition-colors sm:-left-8',
                  entry.current ? 'border-accent' : 'border-white/25 group-hover:border-accent',
                )}
              >
                {entry.current ? (
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
                  </span>
                ) : null}
              </span>

              <div className="flex flex-wrap items-center gap-2">
                <p className="font-mono text-xs tracking-[0.12em] text-faint uppercase">{entry.period}</p>
                {entry.current ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-2 py-0.5 font-mono text-[10px] tracking-[0.14em] text-accent uppercase">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
                    </span>
                    Current
                  </span>
                ) : null}
              </div>

              <h4 className="mt-1.5 font-display text-lg leading-snug font-medium text-paper">{entry.role}</h4>
              <p className="text-sm text-muted">
                {entry.organisation}
                {entry.location ? <span className="text-faint"> · {entry.location}</span> : null}
              </p>
              {entry.description ? (
                <p className="mt-2.5 max-w-prose text-sm leading-relaxed text-muted/90">{entry.description}</p>
              ) : null}
            </motion.li>
          ))}
        </ol>
      </div>
    </div>
  )
}

/** Experience & education: two timelines side by side. */
export function Experience() {
  return (
    <Section
      id="experience"
      index="02"
      eyebrow="Experience & Education"
      title="Eleven years of frames. Five years of medicine."
      description="The clinical and the creative run in parallel — the timeline on the left is where the work happens, the one on the right is where it was learned."
      className="border-t border-white/[0.06]"
    >
      <div className="grid grid-cols-1 gap-14 lg:grid-cols-2 lg:gap-16">
        <Timeline title="Experience" icon={Briefcase} entries={EXPERIENCE} />
        <Timeline title="Education" icon={GraduationCap} entries={EDUCATION} />
      </div>
    </Section>
  )
}
