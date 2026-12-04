import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'

const phrases = ['Physicist', 'Chef', 'Engineer']

export const FlipText = () => {
  const [index, setIndex] = useState(0)
  const [show, setShow] = useState(true)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    if (reduceMotion) return
    let transitionTimer: ReturnType<typeof setTimeout>
    const sequence = setInterval(() => {
      setShow(false) // trigger exit
      transitionTimer = setTimeout(() => {
        setIndex((i) => (i + 1) % phrases.length)
        setShow(true) // trigger enter
      }, 200) // match exit animation speed
    }, 2500) // total loop time

    return () => {
      clearInterval(sequence)
      clearTimeout(transitionTimer)
    }
  }, [reduceMotion])

  return (
    <div className="relative h-[2.5em] w-auto text-nowrap font-geistmono text-white opacity-50">
      <span className="sr-only">Physicist, Chef, Engineer</span>
      <AnimatePresence mode="wait" initial={false}>
        {show && (
          <motion.div
            aria-hidden="true"
            key={phrases[index]}
            initial={reduceMotion ? false : { y: '-100%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="absolute w-auto"
          >
            {phrases[index]}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
