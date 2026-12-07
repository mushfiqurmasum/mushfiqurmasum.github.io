import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

interface TypewriterProps {
  words: string[]
  className?: string
}

const TYPE_MS = 70
const DELETE_MS = 34
const HOLD_MS = 1900

/**
 * Cycles through `words` with a typewriter effect.
 * With reduced motion the words cross-fade instead (no per-character motion),
 * and screen readers always get the full list once.
 */
export function Typewriter({ words, className }: TypewriterProps) {
  const reduceMotion = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [text, setText] = useState(words[0] ?? '')
  const [phase, setPhase] = useState<'typing' | 'holding' | 'deleting'>('holding')

  // Typewriter loop: type → hold → delete → next word.
  useEffect(() => {
    if (reduceMotion || words.length < 2) return
    const current = words[index]
    let timer = 0

    if (phase === 'typing') {
      if (text.length < current.length) {
        timer = window.setTimeout(() => setText(current.slice(0, text.length + 1)), TYPE_MS)
      } else {
        timer = window.setTimeout(() => setPhase('holding'), 0)
      }
    } else if (phase === 'holding') {
      timer = window.setTimeout(() => setPhase('deleting'), HOLD_MS)
    } else if (text.length > 0) {
      timer = window.setTimeout(() => setText(current.slice(0, text.length - 1)), DELETE_MS)
    } else {
      timer = window.setTimeout(() => {
        setIndex((i) => (i + 1) % words.length)
        setPhase('typing')
      }, 0)
    }

    return () => window.clearTimeout(timer)
  }, [text, phase, index, words, reduceMotion])

  // Reduced motion: slow, gentle cross-fade between words.
  useEffect(() => {
    if (!reduceMotion || words.length < 2) return
    const interval = window.setInterval(() => setIndex((i) => (i + 1) % words.length), 3200)
    return () => window.clearInterval(interval)
  }, [reduceMotion, words.length])

  return (
    <span className={className}>
      <span className="sr-only">{words.join(', ')}</span>
      <span aria-hidden="true" className="inline-flex items-center">
        {reduceMotion ? (
          <AnimatePresence mode="wait">
            <motion.span
              key={words[index]}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              {words[index]}
            </motion.span>
          </AnimatePresence>
        ) : (
          <span>{text}</span>
        )}
        <span className="caret ml-1 inline-block h-[0.95em] w-[2px] translate-y-[0.08em] bg-accent" />
      </span>
    </span>
  )
}
