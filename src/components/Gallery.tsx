import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Photo } from '../data/photography'
import { cn } from '../lib/utils'

function GalleryImage({ photo }: { photo: Photo }) {
  const [loaded, setLoaded] = useState(false)

  return (
    <div className="relative h-full w-full">
      {/* Blurred placeholder shown until the full frame arrives. */}
      {photo.blurDataURL ? (
        <div
          aria-hidden="true"
          className={cn(
            'absolute inset-0 scale-110 bg-cover bg-center transition-opacity duration-700',
            loaded ? 'opacity-0' : 'opacity-100',
          )}
          style={{ backgroundImage: `url(${photo.blurDataURL})` }}
        />
      ) : null}
      <img
        src={photo.src}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        loading="lazy"
        decoding="async"
        draggable={false}
        onLoad={() => setLoaded(true)}
        ref={(node) => {
          // Cached images can finish before React attaches onLoad.
          if (node?.complete) setLoaded(true)
        }}
        className={cn(
          'h-full w-full object-cover transition-[transform,opacity,filter] duration-700 ease-out group-hover:scale-[1.04]',
          loaded ? 'opacity-100 blur-0' : 'opacity-0 blur-sm',
        )}
      />
    </div>
  )
}

/** "Documentary · Dhaka · 2019" — skips the parts that are not known. */
function photoMeta(photo: Photo): string {
  return [photo.category, photo.location, photo.year].filter(Boolean).join(' · ')
}

interface GalleryProps {
  photos: Photo[]
  /** Called with the photo id and the button that opened it (to restore focus). */
  onOpen: (id: string, trigger: HTMLElement | null) => void
}

/**
 * "Selected frames" carousel.
 *
 * A horizontal, snap-scrolling filmstrip: every frame keeps its own aspect
 * ratio at a shared height, so nothing is cropped. It can be scrolled by
 * touch, trackpad, mouse drag, the arrow keys or the previous/next buttons;
 * clicking a frame opens the lightbox.
 */
export function Gallery({ photos, onOpen }: GalleryProps) {
  const trackRef = useRef<HTMLUListElement>(null)
  const reduceMotion = useReducedMotion()
  const [active, setActive] = useState(0)
  const [bounds, setBounds] = useState({ start: true, end: false })
  const [dragging, setDragging] = useState(false)
  const drag = useRef<{ x: number; scroll: number } | null>(null)
  const suppressClick = useRef(false)

  const slides = () => Array.from(trackRef.current?.querySelectorAll<HTMLLIElement>('li') ?? [])

  /** Keep the counter, progress bar and button states in step with the scroll position. */
  const sync = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    const max = track.scrollWidth - track.clientWidth
    setBounds({ start: track.scrollLeft <= 4, end: track.scrollLeft >= max - 4 })

    const edge = track.getBoundingClientRect().left + parseFloat(getComputedStyle(track).paddingLeft) + 8
    let current = 0
    slides().forEach((slide, index) => {
      if (slide.getBoundingClientRect().left <= edge) current = index
    })
    setActive(current)
  }, [])

  // Scroll listeners. A new filter also returns the carousel to the first frame.
  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    track.scrollTo({ left: 0, behavior: 'auto' })
    const frame = window.requestAnimationFrame(sync)
    track.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('resize', sync)
    return () => {
      window.cancelAnimationFrame(frame)
      track.removeEventListener('scroll', sync)
      window.removeEventListener('resize', sync)
    }
  }, [sync, photos])

  const goTo = (index: number) => {
    const track = trackRef.current
    const items = slides()
    const target = items[Math.max(0, Math.min(items.length - 1, index))]
    if (!track || !target) return
    const padding = parseFloat(getComputedStyle(track).paddingLeft)
    track.scrollTo({ left: target.offsetLeft - padding, behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  // Mouse drag-to-scroll. Touch and trackpads use native scrolling.
  const onPointerDown = (event: React.PointerEvent<HTMLUListElement>) => {
    if (event.pointerType !== 'mouse' || !trackRef.current) return
    drag.current = { x: event.clientX, scroll: trackRef.current.scrollLeft }
  }

  const onPointerMove = (event: React.PointerEvent<HTMLUListElement>) => {
    const state = drag.current
    const track = trackRef.current
    if (!state || !track) return
    const delta = event.clientX - state.x
    if (!dragging && Math.abs(delta) < 6) return
    if (!dragging) setDragging(true)
    suppressClick.current = true
    track.scrollLeft = state.scroll - delta
  }

  const endDrag = () => {
    if (!drag.current) return
    drag.current = null
    setDragging(false)
    // Let the click that follows a drag pass before re-enabling clicks.
    window.setTimeout(() => {
      suppressClick.current = false
    }, 0)
  }

  const pad = (value: number) => String(value).padStart(2, '0')

  return (
    <div>
      <ul
        ref={trackRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="Selected frames — use the left and right arrow keys to scroll"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') {
            event.preventDefault()
            goTo(active + 1)
          } else if (event.key === 'ArrowLeft') {
            event.preventDefault()
            goTo(active - 1)
          }
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onPointerCancel={endDrag}
        className={cn(
          'carousel-track relative -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 scroll-pl-5 select-none sm:-mx-8 sm:gap-5 sm:px-8 sm:scroll-pl-8',
          dragging ? 'snap-none cursor-grabbing' : 'cursor-grab',
        )}
      >
        {photos.map((photo, index) => (
          <li
            key={photo.id}
            className="relative shrink-0 snap-start"
            style={{ height: 'var(--slide-h)', aspectRatio: `${photo.width} / ${photo.height}` }}
          >
            <motion.figure
              initial={{ opacity: 0, y: reduceMotion ? 0 : 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: Math.min(index * 0.04, 0.4), ease: [0.22, 1, 0.36, 1] }}
              className="group relative h-full w-full overflow-hidden rounded-2xl border border-white/[0.08] bg-ink-900"
            >
              <button
                type="button"
                data-cursor="view"
                onClick={(event) => {
                  if (suppressClick.current) return
                  onOpen(photo.id, event.currentTarget)
                }}
                aria-label={`Open “${photo.title}” — ${photoMeta(photo)} — in full screen`}
                className="block h-full w-full cursor-pointer text-left"
              >
                <GalleryImage photo={photo} />
              </button>

              <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink-950/90 via-ink-950/45 to-transparent p-4 opacity-100 transition-opacity duration-300 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                <p className="font-display text-base font-medium tracking-tight text-paper">{photo.title}</p>
                <p className="mt-0.5 font-mono text-[10px] tracking-[0.16em] text-white/70 uppercase">
                  {photoMeta(photo)}
                </p>
              </figcaption>

              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-accent/0 transition-all duration-300 group-hover:ring-accent/40"
              />
            </motion.figure>
          </li>
        ))}
      </ul>

      {/* Controls */}
      <div className="mt-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <p className="font-mono text-xs tracking-[0.18em] text-muted uppercase" aria-live="off">
            <span className="text-paper">{pad(active + 1)}</span>
            <span className="text-faint"> / {pad(photos.length)}</span>
          </p>
          <span aria-hidden="true" className="h-px w-24 bg-white/10 sm:w-44">
            <span
              className="block h-full bg-accent transition-[width] duration-300"
              style={{ width: `${((active + 1) / photos.length) * 100}%` }}
            />
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => goTo(active - 1)}
            disabled={bounds.start}
            aria-label="Previous frame"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.03] text-paper transition-colors hover:border-accent/60 hover:text-accent disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-white/12 disabled:hover:text-paper"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => goTo(active + 1)}
            disabled={bounds.end}
            aria-label="Next frame"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.03] text-paper transition-colors hover:border-accent/60 hover:text-accent disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-white/12 disabled:hover:text-paper"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
