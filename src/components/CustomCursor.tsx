import { useEffect, useState } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'

type Variant = 'default' | 'link' | 'view'

/**
 * A soft ring that trails the pointer. It never replaces the native cursor,
 * is only mounted for fine pointers, and disappears entirely when the user
 * prefers reduced motion. Elements with `data-cursor="view"` (gallery frames)
 * turn it into a "View" badge.
 */
export function CustomCursor() {
  const reduceMotion = useReducedMotion()
  const [enabled, setEnabled] = useState(false)
  const [visible, setVisible] = useState(false)
  const [variant, setVariant] = useState<Variant>('default')

  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const springX = useSpring(x, { stiffness: 420, damping: 34, mass: 0.35 })
  const springY = useSpring(y, { stiffness: 420, damping: 34, mass: 0.35 })

  useEffect(() => {
    const media = window.matchMedia('(pointer: fine)')
    const update = () => setEnabled(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!enabled) return

    const onMove = (event: MouseEvent) => {
      x.set(event.clientX)
      y.set(event.clientY)
      if (!visible) setVisible(true)

      const target = event.target as Element | null
      if (!target) return
      if (target.closest('[data-cursor="view"]')) setVariant('view')
      else if (target.closest('a, button, [role="button"], input, textarea, select, label')) setVariant('link')
      else setVariant('default')
    }

    const onLeave = () => setVisible(false)

    window.addEventListener('mousemove', onMove, { passive: true })
    document.addEventListener('mouseleave', onLeave)
    return () => {
      window.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseleave', onLeave)
    }
  }, [enabled, visible, x, y])

  if (!enabled || reduceMotion) return null

  const size = variant === 'view' ? 76 : variant === 'link' ? 46 : 26

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[70] hidden lg:flex items-center justify-center rounded-full"
      style={{ x: springX, y: springY, translateX: '-50%', translateY: '-50%' }}
      animate={{
        width: size,
        height: size,
        opacity: visible ? 1 : 0,
        backgroundColor: variant === 'view' ? 'rgba(10,10,11,0.72)' : 'rgba(79,216,198,0.0)',
        borderColor: variant === 'default' ? 'rgba(255,255,255,0.28)' : 'rgba(79,216,198,0.75)',
      }}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
    >
      <span
        className="font-mono text-[10px] tracking-[0.2em] text-paper uppercase transition-opacity duration-200"
        style={{ opacity: variant === 'view' ? 1 : 0 }}
      >
        View
      </span>
    </motion.div>
  )
}
