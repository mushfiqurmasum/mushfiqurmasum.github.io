import { motion } from 'framer-motion'
import { MapPin, Stethoscope, Camera, Sparkles } from 'lucide-react'
import { ABOUT, STATS } from '../data/about'
import { SITE } from '../data/site'
import { Counter } from '../components/Counter'
import { Reveal, Section } from '../components/Section'
import { EASE_OUT } from '../lib/motion'

const FACT_ICONS = [MapPin, Stethoscope, Camera, Sparkles]

/** About: bio, circular portrait, quick facts and animated counters. */
export function About() {
  return (
    <Section id="about" index="01" eyebrow={ABOUT.eyebrow} title={ABOUT.title} className="border-t border-white/[0.06]">
      <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
        {/* Portrait — circular crop, ringed, soft glow */}
        <Reveal className="lg:col-span-5">
          <div className="relative mx-auto w-60 sm:w-72 lg:w-full lg:max-w-[20rem]">
            <div
              aria-hidden="true"
              className="absolute -inset-4 rounded-full bg-[radial-gradient(closest-side,rgba(79,216,198,0.22),transparent)] blur-2xl"
            />
            <div className="relative aspect-square overflow-hidden rounded-full border border-white/14 bg-ink-900">
              <img
                src={SITE.portraitAbout}
                alt={SITE.portraitAboutAlt}
                width={900}
                height={900}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-center transition-transform duration-700 ease-out hover:scale-[1.06]"
              />
            </div>
            {/* Thin orbit ring */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-3 rounded-full border border-accent/20"
            />
            {/* Dashed orbit rings drift in opposite directions. */}
            <div
              aria-hidden="true"
              className="spin-slow pointer-events-none absolute -inset-6 hidden rounded-full border border-dashed border-white/[0.07] sm:block"
            />
            <div
              aria-hidden="true"
              className="spin-slow-rev pointer-events-none absolute -inset-9 hidden rounded-full border border-dotted border-accent/15 sm:block"
            />
          </div>
        </Reveal>

        {/* Bio + facts */}
        <div className="lg:col-span-7">
          <div className="space-y-5">
            {ABOUT.paragraphs.map((paragraph, index) => (
              <Reveal key={index} delay={0.08 * index}>
                <p
                  className={
                    index === 0
                      ? 'text-lg leading-relaxed text-paper/95 sm:text-xl'
                      : 'text-base leading-relaxed text-muted sm:text-[17px]'
                  }
                >
                  {paragraph}
                </p>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.2}>
            <dl className="mt-9 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {ABOUT.facts.map((fact, index) => {
                const Icon = FACT_ICONS[index % FACT_ICONS.length]
                return (
                  <div
                    key={fact.label}
                    className="glass flex items-start gap-3.5 rounded-2xl px-4 py-3.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-[0_12px_32px_-16px_rgba(79,216,198,0.35)]"
                  >
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <dt className="font-mono text-[11px] tracking-[0.16em] text-faint uppercase">{fact.label}</dt>
                      <dd className="mt-0.5 text-sm text-paper">{fact.value}</dd>
                    </div>
                  </div>
                )
              })}
            </dl>
          </Reveal>
        </div>
      </div>

      {/* Counters */}
      <Reveal delay={0.1}>
        <div className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/[0.08] bg-white/[0.06] lg:mt-20 lg:grid-cols-4">
          {STATS.map((stat, index) => (
            <motion.div
              key={stat.id}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, delay: 0.08 * index, ease: EASE_OUT }}
              className="group relative bg-ink-950 p-6 transition-colors duration-300 hover:bg-ink-900 sm:p-8"
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-6 top-0 h-px origin-left scale-x-0 bg-accent transition-transform duration-500 group-hover:scale-x-100"
              />
              {/* The animated number is decorative; screen readers get the final sentence. */}
              <p
                aria-hidden="true"
                className="font-display text-4xl font-medium tracking-tight text-paper sm:text-5xl lg:text-6xl"
              >
                <Counter value={stat.value} className="tabular-nums" />
                {stat.suffix ? <span className="text-accent">{stat.suffix}</span> : null}
              </p>
              <p aria-hidden="true" className="mt-2 font-mono text-[11px] tracking-[0.16em] text-muted uppercase">
                {stat.label}
              </p>
              <span className="sr-only">{stat.srLabel}</span>
            </motion.div>
          ))}
        </div>
      </Reveal>

      {/* Subtle note so the "years" figure reads correctly */}
      <p className="mt-4 font-mono text-[11px] tracking-[0.14em] text-faint uppercase">
        Photographer since {SITE.photographySince} · Exhibited nationally and internationally
      </p>
    </Section>
  )
}
