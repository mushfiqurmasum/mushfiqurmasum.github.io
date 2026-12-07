import { useEffect, useState } from 'react'
import { NAV_SECTIONS } from '../data/site'

/**
 * Returns the id of the section currently under the "reading line"
 * (about a third of the way down the viewport).
 */
export function useActiveSection(): string {
  const [active, setActive] = useState(NAV_SECTIONS[0]?.id ?? 'home')

  useEffect(() => {
    let ticking = false

    const update = () => {
      ticking = false
      const line = window.innerHeight * 0.34
      let current = NAV_SECTIONS[0]?.id ?? 'home'

      for (const { id } of NAV_SECTIONS) {
        const element = document.getElementById(id)
        if (!element) continue
        if (element.getBoundingClientRect().top <= line) current = id
      }

      // The last section can be shorter than the viewport: treat the bottom of
      // the page as "contact" so the final link still lights up.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24) {
        current = NAV_SECTIONS[NAV_SECTIONS.length - 1]?.id ?? current
      }

      setActive(current)
    }

    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return active
}
