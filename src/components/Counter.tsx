import { useEffect, useRef, useState } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'

interface CounterProps {
  /** Final value. */
  value: number
  /** Seconds the count-up takes. */
  duration?: number
  className?: string
}

/** Counts from 0 to `value` once it scrolls into view. */
export function Counter({ value, duration = 1.6, className }: CounterProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const reduceMotion = useReducedMotion()
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (!inView || reduceMotion) return

    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const progress = Math.min((now - start) / (duration * 1000), 1)
      // Quartic ease-out: fast start, gentle landing.
      const eased = 1 - Math.pow(1 - progress, 4)
      setDisplay(Math.round(eased * value))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [inView, value, duration, reduceMotion])

  // With reduced motion the final value is shown immediately — no counting.
  const shown = reduceMotion ? value : display

  return (
    <span ref={ref} className={className} aria-hidden="true">
      {shown}
    </span>
  )
}
