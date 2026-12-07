import { motion, useReducedMotion } from 'framer-motion'
import { Camera, Sparkles, Stethoscope } from 'lucide-react'
import { SKILL_GROUPS, type SkillGroup } from '../data/skills'
import { Section } from '../components/Section'
import { EASE_OUT } from '../lib/motion'

const ICONS = { stethoscope: Stethoscope, camera: Camera, sparkles: Sparkles }

/** One card per discipline, with staggered tag chips instead of progress bars. */
function SkillCard({ group, index }: { group: SkillGroup; index: number }) {
  const Icon = ICONS[group.icon]
  const reduceMotion = useReducedMotion()

  return (
    <motion.article
      initial={{ opacity: 0, y: reduceMotion ? 0 : 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={reduceMotion ? undefined : { y: -6, transition: { duration: 0.35, ease: EASE_OUT } }}
      viewport={{ once: true, margin: '-70px' }}
      transition={{ duration: 0.7, delay: 0.08 * index, ease: EASE_OUT }}
      className="glass group relative flex h-full flex-col overflow-hidden rounded-3xl p-6 transition-colors duration-300 hover:border-accent/35 hover:shadow-[0_24px_60px_-32px_rgba(0,0,0,0.9)] sm:p-7"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-48 w-48 rounded-full bg-[radial-gradient(closest-side,rgba(79,216,198,0.14),transparent)] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      />

      <header className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-xl font-medium tracking-tight text-paper">{group.title}</h3>
          <p className="mt-1 text-sm text-muted">{group.caption}</p>
        </div>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-accent/25 bg-accent/10 text-accent">
          <Icon className="h-5 w-5 transition-transform duration-500 ease-out group-hover:-rotate-6 group-hover:scale-110" />
        </span>
      </header>

      <ul className="mt-6 flex flex-wrap gap-2">
        {group.skills.map((skill, skillIndex) => {
          const delay = 0.14 * index + 0.05 * skillIndex
          return (
            <motion.li
              key={skill.label}
              initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.92, y: reduceMotion ? 0 : 8 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.45, delay, ease: EASE_OUT }}
              className="rounded-2xl border border-white/10 bg-white/[0.03] px-3.5 py-2 transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/50 hover:bg-accent/[0.08]"
            >
              <span className="text-sm text-paper">{skill.label}</span>
              {skill.tools ? (
                <span className="mt-1.5 flex flex-wrap gap-1.5">
                  {skill.tools.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-md border border-white/[0.07] bg-ink-950/60 px-1.5 py-0.5 font-mono text-[10px] tracking-[0.06em] text-muted"
                    >
                      {tool}
                    </span>
                  ))}
                </span>
              ) : null}
            </motion.li>
          )
        })}
      </ul>
    </motion.article>
  )
}

/** Skills: grouped glass cards with animated chips. */
export function Skills() {
  return (
    <Section
      id="skills"
      index="04"
      eyebrow="Skills"
      title="What I bring to the bedside, and to the frame."
      description="A working toolkit built across two careers: clinical reasoning and research on one side, image-making and post-production on the other."
      className="border-t border-white/[0.06]"
    >
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SkillCard group={SKILL_GROUPS[0]} index={0} />
        </div>
        <div className="lg:col-span-5">
          <SkillCard group={SKILL_GROUPS[1]} index={1} />
        </div>
        <div className="lg:col-span-3">
          <SkillCard group={SKILL_GROUPS[2]} index={2} />
        </div>
      </div>
    </Section>
  )
}
