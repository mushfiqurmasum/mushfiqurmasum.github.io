import { useCallback, useMemo, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowUpRight, Award as AwardIcon, Images } from 'lucide-react'
import {
  AWARD,
  CATEGORIES,
  EXHIBITIONS,
  EXHIBITION_COUNT,
  FLICKR_ALBUMS,
  FLICKR_PROFILE,
  GALLERY,
  PUBLICATIONS,
  type PhotoCategory,
} from '../data/photography'
import { FlickrAlbums } from '../components/FlickrAlbums'
import { Gallery } from '../components/Gallery'
import { Lightbox } from '../components/Lightbox'
import { Reveal, Section } from '../components/Section'
import { cn } from '../lib/utils'

type Filter = 'All' | PhotoCategory

/** Small labelled sub-heading used inside the photography section. */
function SubHeading({ label, title, count }: { label: string; title: string; count?: string }) {
  return (
    <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
      <div>
        <p className="font-mono text-[11px] tracking-[0.22em] text-accent uppercase">{label}</p>
        <h3 className="mt-2 font-display text-2xl font-medium tracking-tight text-paper sm:text-3xl">{title}</h3>
      </div>
      {count ? <p className="font-mono text-[11px] tracking-[0.16em] text-faint uppercase">{count}</p> : null}
    </div>
  )
}

/** Exhibitions: 17 shows grouped by year along a spine that draws on scroll. */
function Exhibitions() {
  const listRef = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 80%', 'end 70%'] })
  const spine = useTransform(scrollYProgress, [0, 1], [0, 1])

  const firstYear = EXHIBITIONS[0]?.year
  const lastYear = EXHIBITIONS[EXHIBITIONS.length - 1]?.year

  return (
    <div>
      <SubHeading
        label="Exhibitions"
        title="Shown in seventeen exhibitions"
        count={`${EXHIBITION_COUNT} shows · ${firstYear} — ${lastYear}`}
      />

      <div ref={listRef} className="relative mt-8">
        {/* Spine sits in the middle of the gap between the year column and the list. */}
        <div
          aria-hidden="true"
          className="absolute top-2 bottom-2 left-[5rem] w-px bg-white/[0.08] sm:left-[8.25rem]"
        />
        <motion.div
          aria-hidden="true"
          className="absolute top-2 bottom-2 left-[5rem] w-px origin-top bg-gradient-to-b from-accent via-accent/50 to-transparent sm:left-[8.25rem]"
          style={reduceMotion ? { scaleY: 1 } : { scaleY: spine }}
        />

        <ol className="space-y-7">
          {EXHIBITIONS.map((group, groupIndex) => (
            <motion.li
              key={group.year}
              initial={{ opacity: 0, y: reduceMotion ? 0 : 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.55, delay: 0.04 * groupIndex, ease: [0.22, 1, 0.36, 1] }}
              className="relative grid grid-cols-[4rem_1fr] gap-8 sm:grid-cols-[7rem_1fr] sm:gap-10"
            >
              <div className="pt-0.5 text-right">
                <p className="font-display text-lg font-medium tracking-tight text-paper sm:text-xl">{group.year}</p>
                <p className="font-mono text-[10px] tracking-[0.14em] text-faint uppercase">
                  {group.exhibitions.length} {group.exhibitions.length === 1 ? 'show' : 'shows'}
                </p>
              </div>

              {/* Year marker */}
              <span
                aria-hidden="true"
                className="absolute top-2 left-[5rem] h-[9px] w-[9px] -translate-x-1/2 rounded-full border border-accent bg-ink-950 sm:left-[8.25rem]"
              />

              <ul className="max-w-2xl space-y-1.5">
                {group.exhibitions.map((exhibition) => (
                  <li
                    key={`${group.year}-${exhibition.title}`}
                    className="group -mx-3 flex flex-col rounded-xl px-3 py-2 transition-colors duration-300 hover:bg-white/[0.03] sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                  >
                    <span className="text-sm text-paper transition-colors group-hover:text-accent sm:text-[15px]">
                      {exhibition.title}
                    </span>
                    <span className="font-mono text-[11px] tracking-[0.08em] text-faint sm:shrink-0">
                      {exhibition.organiser}
                    </span>
                  </li>
                ))}
              </ul>
            </motion.li>
          ))}
        </ol>
      </div>
    </div>
  )
}

/** Publications: link cards with outlet and date. */
function Publications() {
  return (
    <div>
      <SubHeading label="Published in" title="Selected publications" count={`${PUBLICATIONS.length} features`} />
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {PUBLICATIONS.map((publication, index) => (
          <motion.li
            key={publication.id}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.55, delay: 0.06 * index, ease: [0.22, 1, 0.36, 1] }}
          >
            <a
              href={publication.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group glass flex h-full flex-col justify-between rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 hover:border-accent/45"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <p className="font-mono text-[11px] tracking-[0.16em] text-accent uppercase">{publication.outlet}</p>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-faint transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
                </div>
                <h4 className="mt-3 font-display text-lg leading-snug font-medium text-paper">{publication.title}</h4>
              </div>
              <p className="mt-5 font-mono text-[11px] tracking-[0.12em] text-faint uppercase">
                {publication.date}
                {publication.via ? ` · ${publication.via}` : ''}
              </p>
            </a>
          </motion.li>
        ))}
      </ul>
    </div>
  )
}

/** Award card. */
function AwardCard() {
  return (
    <div>
      <SubHeading label="Recognition" title="National award" />
      <Reveal>
        <div className="glass relative overflow-hidden rounded-3xl p-6 sm:p-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-20 h-52 w-52 rounded-full bg-[radial-gradient(closest-side,rgba(79,216,198,0.2),transparent)]"
          />
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-accent/30 bg-accent/10 text-accent">
              <AwardIcon className="h-6 w-6" />
            </span>
            <div>
              <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">{AWARD.note}</p>
              <p className="mt-2 font-display text-3xl font-medium tracking-tight text-paper">{AWARD.place}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                {AWARD.title}, <span className="text-paper">{AWARD.year}</span>
              </p>
            </div>
          </div>
        </div>
      </Reveal>

      <Reveal delay={0.1}>
        <p className="mt-5 text-sm leading-relaxed text-muted">
          Work has also been exhibited at national and international photography shows, and published in Teen Vogue and
          The Daily Star.
        </p>
      </Reveal>
    </div>
  )
}

/**
 * Photography — the visual centrepiece: filterable masonry gallery with a
 * lightbox, followed by the award, publications and exhibitions.
 */
export function Photography() {
  const [filter, setFilter] = useState<Filter>('All')
  const [activeId, setActiveId] = useState<string | null>(null)
  const triggerRef = useRef<HTMLElement | null>(null)

  const photos = useMemo(
    () => (filter === 'All' ? GALLERY : GALLERY.filter((photo) => photo.category === filter)),
    [filter],
  )

  const counts = useMemo(() => {
    const map = new Map<Filter, number>([['All', GALLERY.length]])
    for (const category of CATEGORIES) {
      map.set(category, GALLERY.filter((photo) => photo.category === category).length)
    }
    return map
  }, [])

  const activeIndex = activeId ? photos.findIndex((photo) => photo.id === activeId) : -1

  const openPhoto = useCallback((id: string, trigger: HTMLElement | null) => {
    triggerRef.current = trigger
    setActiveId(id)
  }, [])

  const closePhoto = useCallback(() => {
    setActiveId(null)
    // Give focus back to the frame that opened the viewer.
    window.requestAnimationFrame(() => triggerRef.current?.focus())
  }, [])

  const navigate = useCallback(
    (index: number) => {
      const target = photos[index]
      if (target) setActiveId(target.id)
    },
    [photos],
  )

  const filters: Filter[] = ['All', ...CATEGORIES]

  return (
    <Section
      id="photography"
      index="05"
      eyebrow="Photography"
      title="Frames that listen before they speak."
      description="Documentary and street work from eleven years of photographing across Bangladesh — exhibited seventeen times and published in Teen Vogue and The Daily Star."
      className="border-t border-white/[0.06]"
    >
      {/* Live albums */}
      <Reveal className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-[11px] tracking-[0.18em] text-faint uppercase">
          {FLICKR_ALBUMS.length} albums · select a frame to browse
        </p>
        <a
          href={FLICKR_PROFILE}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.18em] text-muted uppercase transition-colors hover:text-accent"
        >
          All photos on Flickr
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
      </Reveal>

      <Reveal delay={0.05}>
        <FlickrAlbums albums={FLICKR_ALBUMS} />
      </Reveal>

      {/* Self-hosted gallery with category filters and a lightbox */}
      <div className="mt-20 lg:mt-24">
        <SubHeading label="Gallery" title="Selected frames" count={`${GALLERY.length} photographs`} />

        <Reveal className="mb-8 flex flex-wrap items-center gap-2">
          <span className="mr-1 flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] text-faint uppercase">
            <Images className="h-3.5 w-3.5" aria-hidden="true" />
            Filter
          </span>
          {filters.map((option) => {
            const isActive = filter === option
            return (
              <button
                key={option}
                type="button"
                onClick={() => {
                  setActiveId(null)
                  setFilter(option)
                }}
                aria-pressed={isActive}
                className={cn(
                  'relative cursor-pointer rounded-full px-4 py-2 text-sm transition-colors',
                  isActive
                    ? 'text-[#04201d]'
                    : 'border border-white/10 bg-white/[0.02] text-muted hover:border-white/25 hover:text-paper',
                )}
              >
                {isActive ? (
                  <motion.span
                    layoutId="filter-pill"
                    className="absolute inset-0 rounded-full bg-accent"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                ) : null}
                <span className="relative">
                  {option}
                  <span className={cn('ml-2 font-mono text-[10px]', isActive ? 'text-[#04201d]/70' : 'text-faint')}>
                    {counts.get(option) ?? 0}
                  </span>
                </span>
              </button>
            )
          })}
        </Reveal>

        {/* Keyed by filter so the grid fades in on every change. */}
        <motion.div key={filter} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
          <Gallery photos={photos} onOpen={openPhoto} />
        </motion.div>
      </div>

      {/* Recognition + publications */}
      <div className="mt-20 grid grid-cols-1 gap-14 lg:mt-24 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <AwardCard />
        </div>
        <div className="lg:col-span-7">
          <Publications />
        </div>
      </div>

      {/* Exhibitions */}
      <div className="mt-20 lg:mt-24">
        <Exhibitions />
      </div>

      {activeIndex >= 0 ? (
        <Lightbox photos={photos} index={activeIndex} onClose={closePhoto} onNavigate={navigate} />
      ) : null}
    </Section>
  )
}
