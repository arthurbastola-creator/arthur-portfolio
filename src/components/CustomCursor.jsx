import { useEffect, useRef, useState } from 'react'
import { motion, useSpring } from 'framer-motion'

export default function CustomCursor() {
  const [hovered, setHovered] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [clicking, setClicking] = useState(false)
  const cursorLabel = useRef('')

  const springConfig = { damping: 25, stiffness: 300, mass: 0.5 }
  const x = useSpring(0, springConfig)
  const y = useSpring(0, springConfig)

  useEffect(() => {
    if (window.matchMedia('(max-width: 768px)').matches) {
      setHidden(true)
      return
    }

    const move = (e) => {
      x.set(e.clientX)
      y.set(e.clientY)
    }

    const down = () => setClicking(true)
    const up = () => setClicking(false)

    const handleOver = (e) => {
      const target = e.target.closest('a, button, [data-cursor]')
      if (target) {
        setHovered(true)
        cursorLabel.current = target.dataset?.cursor || ''
      }
    }

    const handleOut = (e) => {
      const target = e.target.closest('a, button, [data-cursor]')
      if (target) {
        setHovered(false)
        cursorLabel.current = ''
      }
    }

    const leave = () => setHidden(true)
    const enter = () => setHidden(false)

    window.addEventListener('mousemove', move)
    window.addEventListener('mousedown', down)
    window.addEventListener('mouseup', up)
    document.addEventListener('mouseover', handleOver)
    document.addEventListener('mouseout', handleOut)
    document.addEventListener('mouseleave', leave)
    document.addEventListener('mouseenter', enter)

    return () => {
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mousedown', down)
      window.removeEventListener('mouseup', up)
      document.removeEventListener('mouseover', handleOver)
      document.removeEventListener('mouseout', handleOut)
      document.removeEventListener('mouseleave', leave)
      document.removeEventListener('mouseenter', enter)
    }
  }, [x, y])

  if (hidden) return null

  return (
    <>
      <motion.div
        style={{ x, y }}
        className="pointer-events-none fixed top-0 left-0 z-[9999] mix-blend-difference"
      >
        <motion.div
          animate={{
            width: hovered ? 80 : clicking ? 16 : 40,
            height: hovered ? 80 : clicking ? 16 : 40,
            x: hovered ? -40 : clicking ? -8 : -20,
            y: hovered ? -40 : clicking ? -8 : -20,
          }}
          transition={{ type: 'spring', damping: 20, stiffness: 300 }}
          className="rounded-full border border-white/80 flex items-center justify-center"
        >
          {hovered && cursorLabel.current && (
            <span className="text-white text-[10px] tracking-wider uppercase font-sans">
              {cursorLabel.current}
            </span>
          )}
        </motion.div>
      </motion.div>

      <motion.div
        style={{ x, y }}
        className="pointer-events-none fixed top-0 left-0 z-[9999] mix-blend-difference"
      >
        <motion.div
          animate={{
            width: clicking ? 8 : 4,
            height: clicking ? 8 : 4,
            x: clicking ? -4 : -2,
            y: clicking ? -4 : -2,
            opacity: hovered ? 0 : 1,
          }}
          transition={{ type: 'spring', damping: 20, stiffness: 400 }}
          className="rounded-full bg-white"
        />
      </motion.div>
    </>
  )
}
