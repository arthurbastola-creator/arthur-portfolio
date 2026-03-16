import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'

export default function StickyStartCTA() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > window.innerHeight * 0.5)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-6 right-4 md:bottom-8 md:right-8 z-[90]"
        >
          <Link
            to="/start-project"
            data-cursor="go"
            className="group flex items-center gap-3 bg-primary text-background pl-5 pr-4 py-3 rounded-full shadow-[0_8px_30px_-4px_rgba(0,0,0,0.3)] hover:shadow-[0_12px_40px_-4px_rgba(0,0,0,0.4)] transition-all duration-300 hover:scale-105"
          >
            <span className="text-sm font-sans font-medium tracking-wide whitespace-nowrap">
              Let&apos;s Start Building
            </span>
            <motion.span
              animate={{ x: [0, 4, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              className="text-background/70 text-lg"
            >
              →
            </motion.span>
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
