import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, ChevronDown, FileText, FlaskConical, MapPin, UserRound } from 'lucide-react'
import { FEATURED_PROJECT, PROJECTS, type ResearchProject } from '../data/research'
import { Reveal, Section } from '../components/Section'
import { cn } from '../lib/utils'

/** Opens the contact form with a pre-filled message. */
function requestFullText(project: ResearchProject) {
  window.dispatchEvent(
    new CustomEvent('contact:prefill', {
      detail: {
        subject: `Research: ${project.title}`,
        message: `Hello Mushfiqur,\n\nI would like to request the full text / further details of “${project.title}”.\n\n`,
      },
    }),
  )
}

/**
 * Metadata row. Rows without a value are dropped, unless `placeholder` is
 * given — the Role row uses it so the slot stays visible until it is filled in.
 */
function MetaRow({
  icon: Icon,
  label,
  value,
  placeholder,
}: {
  icon: typeof UserRound
  label: string
  value?: string
  placeholder?: string
}) {
  if (!value && !placeholder) return null

  return (
    <div className="flex items-start gap-3 py-2.5">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
      <div className="min-w-0">
        <p className="font-mono text-[10px] tracking-[0.18em] text-faint uppercase">{label}</p>
        {value ? (
          <p className="mt-0.5 text-sm text-paper">{value}</p>
        ) : (
          <p className="mt-0.5 text-sm text-faint italic">{placeholder}</p>
        )}
      </div>
    </div>
  )
}

/** Large card for the featured project. */
function FeaturedProject({ project }: { project: ResearchProject }) {
  const [open, setOpen] = useState(false)
  const reduceMotion = useReducedMotion()

  return (
    <Reveal>
      <article className="glass relative overflow-hidden rounded-3xl p-6 sm:p-9 lg:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 -right-24 h-80 w-80 rounded-full bg-[radial-gradient(closest-side,rgba(79,216,198,0.16),transparent)]"
        />

        <div className="relative grid grid-cols-1 gap-9 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-accent uppercase">
                <FlaskConical className="h-3 w-3" aria-hidden="true" />
                Featured project
              </span>
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[10px] tracking-[0.12em] text-muted uppercase"
                >
                  {tag}
                </span>
              ))}
            </div>

            <h3 className="mt-5 font-display text-2xl leading-[1.15] font-medium tracking-tight text-paper sm:text-3xl lg:text-4xl">
              {project.title}
            </h3>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-[17px]">{project.summary}</p>

            {/* Abstract (expandable) */}
            {project.abstract ? (
              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => setOpen((value) => !value)}
                  aria-expanded={open}
                  aria-controls={`${project.id}-abstract`}
                  className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs tracking-[0.16em] text-accent uppercase transition-colors hover:text-[#7fe9db]"
                >
                  {open ? 'Hide abstract' : 'Read abstract'}
                  <ChevronDown className={cn('h-4 w-4 transition-transform duration-300', open && 'rotate-180')} />
                </button>

                <AnimatePresence initial={false}>
                  {open ? (
                    <motion.div
                      id={`${project.id}-abstract`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: reduceMotion ? 0 : 0.4, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="mt-4 max-w-2xl border-l border-accent/30 pl-4 text-sm leading-relaxed text-muted sm:text-[15px]">
                        {project.abstract}
                      </p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            ) : null}

            {/* Actions */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              {project.link ? (
                <a
                  href={project.link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sheen inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-[#04201d] transition-all duration-300 hover:bg-[#6be4d4]"
                >
                  {project.link.label}
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              ) : null}

              {project.pdf ? (
                <a
                  href={project.pdf}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-white/14 px-5 py-2.5 text-sm text-paper transition-colors hover:border-accent/60 hover:text-accent"
                >
                  <FileText className="h-4 w-4" />
                  Download PDF
                </a>
              ) : (
                <span
                  aria-disabled="true"
                  className="inline-flex cursor-not-allowed items-center gap-2 rounded-full border border-dashed border-white/14 px-5 py-2.5 text-sm text-faint"
                >
                  <FileText className="h-4 w-4" />
                  PDF not yet available
                </span>
              )}

              <a
                href="#contact"
                onClick={() => requestFullText(project)}
                className="inline-flex items-center gap-2 rounded-full border border-white/14 bg-white/[0.02] px-5 py-2.5 text-sm text-paper transition-colors hover:border-accent/60 hover:bg-accent/10 hover:text-accent"
              >
                Request the full text
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Metadata */}
          <aside className="lg:col-span-4 lg:border-l lg:border-white/[0.08] lg:pl-10">
            <div className="divide-y divide-white/[0.06]">
              <MetaRow icon={UserRound} label="Role" value={project.role} placeholder="To be added" />
              <MetaRow icon={MapPin} label="Setting" value={project.setting} />
              <MetaRow icon={FlaskConical} label="Period" value={project.period} />
            </div>
          </aside>
        </div>
      </article>
    </Reveal>
  )
}

/** Research: one featured project, plus a grid for everything added later. */
export function Research() {
  return (
    <Section
      id="research"
      index="03"
      eyebrow="Research"
      title="Asking better questions, then measuring them."
      description="Clinical medicine is where the questions come from; research is how they get answered. This is the current work — more will appear here as projects are completed and written up."
      className="border-t border-white/[0.06]"
    >
      <FeaturedProject project={FEATURED_PROJECT} />

      {PROJECTS.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          {PROJECTS.map((project, index) => (
            <Reveal key={project.id} delay={0.06 * index}>
              <article className="glass h-full rounded-3xl p-6">
                <div className="flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/10 px-2.5 py-0.5 font-mono text-[10px] tracking-[0.12em] text-muted uppercase"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <h3 className="mt-4 font-display text-xl font-medium tracking-tight text-paper">{project.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{project.summary}</p>
                {project.link ? (
                  <a
                    href={project.link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 text-sm text-accent hover:underline"
                  >
                    {project.link.label}
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                ) : null}
              </article>
            </Reveal>
          ))}
        </div>
      ) : (
        <Reveal delay={0.1}>
          <div className="mt-6 rounded-3xl border border-dashed border-white/10 px-6 py-6 text-center sm:px-8">
            <p className="font-mono text-[11px] tracking-[0.18em] text-faint uppercase">More in progress</p>
            <p className="mx-auto mt-2 max-w-xl text-sm text-muted">
              Further projects, posters and papers will be listed here. Collaborations and undergraduate research
              opportunities are always welcome —{' '}
              <a href="#contact" className="text-accent underline-offset-4 hover:underline">
                get in touch
              </a>
              .
            </p>
          </div>
        </Reveal>
      )}
    </Section>
  )
}
