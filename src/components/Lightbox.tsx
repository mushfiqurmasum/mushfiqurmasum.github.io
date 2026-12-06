import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import type { Photo } from '../data/photography'
import { cn } from '../lib/utils'

interface LightboxProps {
  photos: Photo[]
  index: number
  onClose: () => void
  onNavigate: (index: number) => void
}

/**
 * Full-screen photo viewer.
 *  - Keyboard: ← / → navigate, Esc closes, Tab is trapped inside the dialog.
 *  - Touch: swipe left / right to navigate.
 *  - Click / tap the photo to zoom in on the point you clicked.
 */
export function Lightbox({ photos, index, onClose, onNavigate }: LightboxProps) {
  const photo = photos[index]
  const reduceMotion = useReducedMotion()
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  // Zoom is tied to the photo index, so moving to another frame resets it
  // without an extra render.
  const [zoomedIndex, setZoomedIndex] = useState<number | null>(null)
  const [origin, setOrigin] = useState('50% 50%')
  const zoomed = zoomedIndex === index

  const goPrev = () => onNavigate((index - 1 + photos.length) % photos.length)
  const goNext = () => onNavigate((index + 1) % photos.length)

  // Move focus into the dialog when it opens; the parent restores it on close.
  useEffect(() => {
    closeRef.current?.focus()
  }, [])

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        goNext()
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        goPrev()
      } else if (event.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled])')
        if (focusable.length === 0) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, photos.length, onClose, onNavigate])

  if (!photo) return null

  const handleZoom = (event: React.MouseEvent<HTMLImageElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 100
    const y = ((event.clientY - rect.top) / rect.height) * 100
    setOrigin(`${x.toFixed(1)}% ${y.toFixed(1)}%`)
    setZoomedIndex(zoomed ? null : index)
  }

  const previous = photos[(index - 1 + photos.length) % photos.length]
  const next = photos[(index + 1) % photos.length]

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Photo viewer — ${photo.title}`}
      className="fixed inset-0 z-[80] flex flex-col bg-ink-950/95 backdrop-blur-xl"
    >
      {/* Top bar */}
      <div className="flex shrink-0 items-center justify-between px-4 py-3 sm:px-6 sm:py-4">
        <p className="font-mono text-xs tracking-[0.2em] text-muted uppercase" aria-live="polite">
          <span className="text-paper">{String(index + 1).padStart(2, '0')}</span>
          <span className="text-faint"> / {String(photos.length).padStart(2, '0')}</span>
          <span className="hidden sm:inline"> · {photo.category}</span>
        </p>

        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close photo viewer"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-paper transition-colors hover:border-accent/60 hover:text-accent"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Stage */}
      <div
        className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden px-2 sm:px-16"
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose()
        }}
      >
        <motion.div
          key={photo.id}
          drag={zoomed || reduceMotion ? false : 'x'}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.18}
          onDragEnd={(_, info) => {
            if (info.offset.x < -70 || info.velocity.x < -500) goNext()
            else if (info.offset.x > 70 || info.velocity.x > 500) goPrev()
          }}
          initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="flex h-full w-full items-center justify-center"
        >
          <img
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            onClick={handleZoom}
            draggable={false}
            style={zoomed ? { transform: 'scale(1.7)', transformOrigin: origin } : undefined}
            className={cn(
              'select-none transition-transform duration-500 ease-out',
              zoomed
                ? 'h-full w-full cursor-zoom-out object-cover'
                : 'max-h-full max-w-full cursor-zoom-in object-contain',
            )}
          />
        </motion.div>

        {/* Neighbouring frames are fetched in the background so navigation is instant. */}
        <img src={previous.src} alt="" aria-hidden="true" className="hidden" />
        <img src={next.src} alt="" aria-hidden="true" className="hidden" />

        {photos.length > 1 ? (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous photo"
              className="absolute top-1/2 left-3 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/12 bg-ink-950/70 text-paper backdrop-blur transition-colors hover:border-accent/60 hover:text-accent sm:left-5"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next photo"
              className="absolute top-1/2 right-3 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/12 bg-ink-950/70 text-paper backdrop-blur transition-colors hover:border-accent/60 hover:text-accent sm:right-5"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        ) : null}
      </div>

      {/* Caption */}
      <div className="shrink-0 px-4 py-4 text-center sm:px-6 sm:py-5">
        <p className="font-display text-lg font-medium tracking-tight text-paper sm:text-xl">{photo.title}</p>
        <p className="mt-1 font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
          {[photo.category, photo.location, photo.year].filter(Boolean).join(' · ')}
        </p>
        <p className="mt-2 hidden font-mono text-[10px] tracking-[0.16em] text-faint uppercase sm:block">
          ← → to navigate · click to zoom · swipe on touch · Esc to close
        </p>
      </div>
    </div>,
    document.body,
  )
}
