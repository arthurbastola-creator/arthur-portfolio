import { useEffect, useRef, useMemo } from 'react'
import { motion } from 'framer-motion'
import gsap from 'gsap'

export default function Hero() {
  const lettersRef = useRef([])

  const greeting = useMemo(() => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good Morning'
    if (hour < 18) return 'Good Afternoon'
    return 'Good Evening'
  }, [])

  useEffect(() => {
    if (window.matchMedia('(max-width: 768px)').matches) return

    const onMove = (e) => {
      lettersRef.current.forEach((el) => {
        if (!el) return
        const rect = el.getBoundingClientRect()
        const cx = rect.left + rect.width / 2
        const cy = rect.top + rect.height / 2
        const dx = e.clientX - cx
        const dy = e.clientY - cy
        const dist = Math.sqrt(dx * dx + dy * dy)

        if (dist < 250) {
          const force = (1 - dist / 250) * 12
          const angle = Math.atan2(dy, dx)
          gsap.to(el, { x: -Math.cos(angle) * force, y: -Math.sin(angle) * force, duration: 0.3, ease: 'power2.out' })
        } else {
          gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1,0.3)' })
        }
      })
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  const name = 'Prabachan'.split('')

  const stagger = (i, base = 0.5) => ({
    delay: base + i * 0.04,
    duration: 0.8,
    ease: [0.16, 1, 0.3, 1],
  })

  return (
    <section className="relative min-h-[100svh] flex flex-col justify-between section-padding pt-24 md:pt-28 pb-6 md:pb-10 overflow-hidden">
      <div className="absolute inset-0 items-center justify-center pointer-events-none select-none overflow-hidden hidden md:flex">
        <motion.span
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 0.02, scale: 1 }}
          transition={{ delay: 1.5, duration: 1.5 }}
          className="text-[40vw] font-display font-extrabold text-primary leading-none"
        >
          P
        </motion.span>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.8 }}
        className="flex justify-between items-start relative z-10"
      >
        <span className="text-[10px] tracking-[0.25em] uppercase text-muted/50 font-sans">
          {greeting}
        </span>
        <span className="text-[10px] tracking-[0.25em] uppercase text-muted/50 font-sans">
          &copy;{new Date().getFullYear()}
        </span>
      </motion.div>

      <div className="flex-1 flex flex-col justify-center relative z-10 my-6 md:my-12">
        <div className="flex items-baseline whitespace-nowrap">
          {name.map((char, i) => (
            <motion.span
              key={i}
              ref={(el) => (lettersRef.current[i] = el)}
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={stagger(i)}
              className="hero-letter font-display font-extrabold text-primary inline-block will-change-transform leading-none tracking-tight"
            >
              {char}
            </motion.span>
          ))}
          <motion.span
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 0.15, scale: 1 }}
            transition={{ delay: 1.2, duration: 0.5 }}
            className="hero-letter font-display font-extrabold text-primary inline-block ml-0.5"
          >
            .
          </motion.span>
        </div>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.6 }}
          className="text-[10px] md:text-xs tracking-[0.25em] uppercase text-muted/40 font-sans mt-3 md:mt-4"
        >
          also known as <span className="text-muted/60">Arthur</span>
        </motion.p>

        <div className="relative my-5 md:my-8">
          <div className="w-full h-[1px] bg-border/30" />
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 1, duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="absolute top-0 left-0 w-full h-[1px] bg-primary/20 origin-left"
          />
        </div>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="text-base md:text-2xl lg:text-[1.75rem] text-muted font-sans font-light max-w-lg leading-relaxed md:leading-[1.5] tracking-wide"
        >
          I design and build modern digital experiences
          {' '}that <em className="not-italic text-primary font-medium">stand out</em> and <em className="not-italic text-primary font-medium">perform.</em>
        </motion.p>
      </div>

      <div className="relative z-10 flex flex-col gap-6 md:gap-0 md:flex-row justify-between items-start md:items-end">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.4, duration: 0.8 }}
          className="flex gap-6 md:gap-x-10 w-full md:w-auto"
        >
          <div>
            <span className="text-[9px] md:text-[10px] tracking-[0.2em] uppercase text-muted/40 font-sans block mb-0.5 md:mb-1">Role</span>
            <span className="text-xs md:text-sm font-sans text-primary whitespace-nowrap">Designer & Developer</span>
          </div>
          <div>
            <span className="text-[9px] md:text-[10px] tracking-[0.2em] uppercase text-muted/40 font-sans block mb-0.5 md:mb-1">Based in</span>
            <span className="text-xs md:text-sm font-sans text-primary">Nepal</span>
          </div>
          <div>
            <span className="text-[9px] md:text-[10px] tracking-[0.2em] uppercase text-muted/40 font-sans block mb-0.5 md:mb-1">Status</span>
            <span className="text-xs md:text-sm font-sans text-primary flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              Available
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2, duration: 1 }}
          className="flex items-center gap-3 self-end md:self-auto"
        >
          <span className="text-[9px] md:text-[10px] tracking-[0.3em] uppercase text-muted/30 font-sans">Scroll</span>
          <motion.div
            animate={{ width: ['0.75rem', '2rem', '0.75rem'] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            className="h-[1px] bg-primary/20"
          />
        </motion.div>
      </div>
    </section>
  )
}
