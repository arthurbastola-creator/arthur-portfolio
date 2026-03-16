import { useRef, useEffect, useState } from 'react'
import { motion, useInView } from 'framer-motion'

export default function Footer() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true })
  const [localTime, setLocalTime] = useState('')

  useEffect(() => {
    const update = () => {
      const now = new Date()
      setLocalTime(
        now.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          timeZoneName: 'short',
        })
      )
    }
    update()
    const interval = setInterval(update, 60000)
    return () => clearInterval(interval)
  }, [])

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer ref={ref} className="border-t border-border section-padding py-8 md:py-12">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6 }}
          className="flex flex-col gap-1"
        >
          <span className="text-sm font-sans text-primary">
            &copy; {new Date().getFullYear()} Prabachan
          </span>
          <span className="text-xs font-sans text-muted">
            Designed & built by <span className="text-muted/80">Arthur</span>
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-xs text-muted font-sans tracking-wider"
        >
          Local time {localTime}
        </motion.div>

        <motion.button
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6, delay: 0.2 }}
          onClick={scrollToTop}
          className="text-xs text-muted hover:text-primary transition-colors duration-300 font-sans tracking-wider uppercase link-hover"
        >
          Back to top ↑
        </motion.button>
      </div>
    </footer>
  )
}
