import { useRef } from 'react'
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowUpRight, Camera, Stethoscope } from 'lucide-react'
import { SITE } from '../data/site'
import { EASE_OUT } from '../lib/motion'
import { SocialLinks } from '../components/SocialLinks'
import { Typewriter } from '../components/Typewriter'

/**
 * Letters rise into place one by one behind a mask. Reduced motion gets the
 * plain text immediately.
 */
function LetterRise({ text, delay }: { text: string; delay: number }) {
  const reduceMotion = useReducedMotion()

  return (
    <span className="block overflow-hidden pb-[0.06em]">
      {reduceMotion ? (
        <span className="block">{text}</span>
      ) : (
        text.split('').map((char, index) => (
          <motion.span
            key={`${char}-${index}`}
            aria-hidden="true"
            className="inline-block"
            initial={{ y: '115%' }}
            animate={{ y: '0%' }}
            transition={{ duration: 0.75, delay: delay + index * 0.035, ease: EASE_OUT }}
          >
            {char}
          </motion.span>
        ))
      )}
      <span className="sr-only">{text}</span>
    </span>
  )
}

/** A whole line sliding up from behind a mask — used where per-letter splits would break the gradient. */
function MaskRise({ children, delay, className }: { children: React.ReactNode; delay: number; className?: string }) {
  const reduceMotion = useReducedMotion()

  return (
    <span className="block overflow-hidden pb-[0.06em]">
      <motion.span
        className={className}
        initial={{ y: reduceMotion ? '0%' : '115%' }}
        animate={{ y: '0%' }}
        transition={{ duration: 0.85, delay, ease: EASE_OUT }}
      >
        {children}
      </motion.span>
    </span>
  )
}

/**
 * Full-screen hero: name, tagline, cycling roles, calls to action, social
 * links and the portrait. Subtle pointer parallax and scroll parallax are
 * disabled when the user prefers reduced motion.
 */
export function Hero() {
  const sectionRef = useRef<HTMLElement>(null)
  const reduceMotion = useReducedMotion()

  // Scroll parallax: the portrait drifts down and the copy fades as you leave.
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] })
  const portraitScrollY = useTransform(scrollYProgress, [0, 1], [0, 70])
  const copyOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0])

  // Pointer parallax: tiny, spring-smoothed offsets.
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const smoothX = useSpring(pointerX, { stiffness: 70, damping: 22 })
  const smoothY = useSpring(pointerY, { stiffness: 70, damping: 22 })
  const cardX = useTransform(smoothX, [-0.5, 0.5], [10, -10])
  const cardY = useTransform(smoothY, [-0.5, 0.5], [8, -8])
  const glowX = useTransform(smoothX, [-0.5, 0.5], [-28, 28])
  const glowY = useTransform(smoothY, [-0.5, 0.5], [-22, 22])

  const handlePointerMove = (event: React.MouseEvent<HTMLElement>) => {
    if (reduceMotion) return
    const rect = event.currentTarget.getBoundingClientRect()
    pointerX.set((event.clientX - rect.left) / rect.width - 0.5)
    pointerY.set((event.clientY - rect.top) / rect.height - 0.5)
  }

  const rise = (delay: number) => ({
    initial: { opacity: 0, y: reduceMotion ? 0 : 26 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay, ease: EASE_OUT },
  })

  return (
    <section
      id="home"
      ref={sectionRef}
      onMouseMove={handlePointerMove}
      aria-label="Introduction"
      className="relative flex min-h-[100svh] items-center overflow-hidden pt-24 pb-20 sm:pt-28 sm:pb-24"
    >
      {/* Ambient light */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <motion.div
          style={reduceMotion ? undefined : { x: glowX, y: glowY }}
          className="absolute top-1/2 right-[-10%] h-[46rem] w-[46rem] -translate-y-1/2"
        >
          <div className="breathe h-full w-full rounded-full bg-[radial-gradient(closest-side,rgba(79,216,198,0.16),rgba(79,216,198,0.04)_55%,transparent)] blur-2xl" />
        </motion.div>
        <div className="absolute -top-48 left-[-12%] h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(closest-side,rgba(120,140,255,0.08),transparent)] blur-3xl" />
        <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-ink-950 to-transparent" />
        {/* Viewfinder corner marks */}
        <span className="absolute bottom-6 left-5 hidden h-6 w-6 border-b border-l border-white/15 sm:block sm:left-8" />
        <span className="absolute right-5 bottom-6 hidden h-6 w-6 border-r border-b border-white/15 sm:block sm:right-8" />
      </div>

      <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10">
        {/* Copy */}
        <motion.div style={reduceMotion ? undefined : { opacity: copyOpacity }} className="lg:col-span-7">
          <motion.div
            {...rise(0.05)}
            className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            <span className="font-mono text-[11px] tracking-[0.14em] text-muted uppercase">
              {SITE.currentRole} · {SITE.currentOrgShort}
            </span>
          </motion.div>

          <h1 className="mt-6 text-[clamp(2.9rem,9vw,6.25rem)] leading-[0.95] font-medium tracking-[-0.035em] text-paper">
            <LetterRise text={SITE.nameParts[0]} delay={0.15} />
            <MaskRise
              delay={0.28}
              className="block bg-gradient-to-r from-paper via-paper to-accent bg-clip-text text-transparent"
            >
              {SITE.nameParts[1]}
            </MaskRise>
          </h1>

          <motion.p
            {...rise(0.28)}
            className="mt-5 flex min-h-[1.6em] flex-wrap items-baseline gap-x-2 font-display text-xl tracking-tight text-muted sm:text-2xl"
          >
            <span>I am a</span>
            <Typewriter words={[...SITE.roles]} className="text-accent" />
          </motion.p>

          <motion.p
            {...rise(0.38)}
            className="mt-5 max-w-xl font-serif text-2xl leading-snug text-paper/90 italic sm:text-3xl"
          >
            {SITE.tagline}
          </motion.p>

          <motion.div {...rise(0.48)} className="mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href="#photography"
              className="sheen group inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3.5 text-sm font-semibold text-[#04201d] transition-all duration-300 hover:bg-[#6be4d4] hover:shadow-[0_0_40px_-8px_rgba(79,216,198,0.7)]"
            >
              View Photography
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-full border border-white/14 bg-white/[0.02] px-6 py-3.5 text-sm font-medium text-paper transition-all duration-300 hover:border-accent/60 hover:bg-accent/10 hover:text-accent"
            >
              Get in Touch
            </a>
          </motion.div>

          <motion.div {...rise(0.58)} className="mt-9 flex items-center gap-4">
            <SocialLinks className="flex items-center gap-2.5" />
            <span className="hidden h-px w-10 bg-white/10 sm:block" aria-hidden="true" />
            <span className="hidden font-mono text-[11px] tracking-[0.16em] text-faint uppercase sm:block">
              {SITE.location}
            </span>
          </motion.div>
        </motion.div>

        {/* Portrait */}
        <motion.div
          initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.2, ease: EASE_OUT }}
          style={reduceMotion ? undefined : { y: portraitScrollY }}
          className="lg:col-span-5"
        >
          <motion.div
            style={reduceMotion ? undefined : { x: cardX, y: cardY }}
            className="relative mx-auto w-full max-w-[22rem] sm:max-w-[24rem] lg:max-w-none"
          >
            {/* Glow */}
            <div
              aria-hidden="true"
              className="absolute -inset-5 rounded-[2.5rem] bg-[radial-gradient(closest-side,rgba(79,216,198,0.28),transparent)] blur-2xl"
            />

            <div className="relative aspect-[3/4] overflow-hidden rounded-[1.75rem] border border-white/12 bg-ink-900 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]">
              <img
                src={SITE.portraitHero}
                alt={SITE.portraitAlt}
                width={900}
                height={1200}
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-cover object-top"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-ink-950/85 via-ink-950/10 to-transparent"
              />

              {/* Viewfinder brackets */}
              <span aria-hidden="true" className="absolute top-4 left-4 h-5 w-5 border-t border-l border-white/55" />
              <span aria-hidden="true" className="absolute top-4 right-4 h-5 w-5 border-t border-r border-white/55" />
              <span aria-hidden="true" className="absolute bottom-4 left-4 h-5 w-5 border-b border-l border-white/55" />
              <span
                aria-hidden="true"
                className="absolute right-4 bottom-4 h-5 w-5 border-r border-b border-white/55"
              />

              <div className="absolute inset-x-7 bottom-7 flex items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.2em] text-white/65 uppercase">Currently</p>
                  <p className="mt-1 text-sm leading-snug font-medium text-paper">
                    {SITE.currentRole}, {SITE.currentOrgShort}
                  </p>
                </div>
                <p className="hidden font-mono text-[10px] tracking-[0.14em] text-white/60 sm:block">
                  f/1.8 · 1/250 · ISO 200
                </p>
              </div>
            </div>

            {/* Floating chips — entrance on the outer wrapper, idle bob on the inner card */}
            <motion.div
              initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.75, ease: EASE_OUT }}
              className="absolute -top-4 -right-3 hidden sm:block lg:-right-6"
            >
              <div className="float glass flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5">
                <Stethoscope className="h-4 w-4 text-accent" />
                <span className="text-xs text-paper">MBBS · 2021–2026</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.9, ease: EASE_OUT }}
              className="absolute -bottom-5 -left-3 hidden sm:block lg:-left-6"
            >
              <div className="float-late glass flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5">
                <Camera className="h-4 w-4 text-accent" />
                <span className="text-xs text-paper">Behind the lens since {SITE.photographySince}</span>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      {/* Scroll cue */}
      <a
        href="#about"
        aria-label="Scroll to About"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 text-faint transition-colors hover:text-accent md:flex"
      >
        <span className="font-mono text-[10px] tracking-[0.28em] uppercase">Scroll</span>
        <span className="relative h-10 w-px overflow-hidden bg-white/12">
          <span className="scroll-dot absolute inset-x-0 top-0 h-4 bg-accent" />
        </span>
      </a>
    </section>
  )
}
