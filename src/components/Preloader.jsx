import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

export default function Preloader({ onComplete }) {
  const [count, setCount] = useState(0)
  const [phase, setPhase] = useState(0)

  useEffect(() => {
    let current = 0
    const interval = setInterval(() => {
      current += Math.floor(Math.random() * 4) + 1
      if (current >= 100) {
        current = 100
        clearInterval(interval)
        setTimeout(() => setPhase(1), 300)
        setTimeout(onComplete, 800)
      }
      setCount(current)
    }, 50)
    return () => clearInterval(interval)
  }, [onComplete])

  const letters = 'PRABACHAN'.split('')
  const tagline = 'DESIGN . DEVELOP . DELIVER'.split('')

  return (
    <motion.div
      exit={{ y: '-100%' }}
      transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
      className="fixed inset-0 z-[999] bg-primary flex flex-col items-center justify-center overflow-hidden"
    >
      <motion.div
        className="absolute w-[300px] h-[300px] md:w-[500px] md:h-[500px] rounded-full border border-background/[0.04]"
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
      />
      <motion.div
        className="absolute w-[200px] h-[200px] md:w-[350px] md:h-[350px] rounded-full border border-background/[0.06]"
        animate={{ rotate: -360 }}
        transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
      />

      <motion.div
        className="absolute w-[80px] h-[80px] md:w-[120px] md:h-[120px] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.03) 0%, transparent 70%)' }}
        animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div className="relative z-10 flex flex-col items-center">
        <div className="flex overflow-hidden">
          {letters.map((letter, i) => (
            <motion.span
              key={i}
              initial={{ y: '120%', rotateX: 90 }}
              animate={{ y: '0%', rotateX: 0 }}
              transition={{
                delay: 0.3 + i * 0.07,
                duration: 0.7,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="text-background text-[9vw] md:text-[5.5vw] font-display font-extrabold leading-none"
            >
              {letter}
            </motion.span>
          ))}
        </div>

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.5 }}
          className="text-background/25 text-[10px] md:text-xs tracking-[0.25em] uppercase font-sans mt-4"
        >
          also known as Arthur
        </motion.p>

        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 1.2, duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="w-48 h-[1px] bg-background/15 mt-6 origin-left"
        />

        <div className="flex overflow-hidden mt-5 h-4">
          {tagline.map((char, i) => (
            <motion.span
              key={i}
              initial={{ y: '100%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              transition={{
                delay: 1.5 + i * 0.025,
                duration: 0.4,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="text-background/20 text-[10px] md:text-[11px] tracking-[0.3em] uppercase font-sans font-light"
            >
              {char === ' ' ? '\u00A0' : char}
            </motion.span>
          ))}
        </div>

        <div className="mt-6 flex items-center gap-4">
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: phase === 1 ? 0 : 1 }}
            transition={{ delay: 1.4, duration: 0.3 }}
            className="text-background/35 text-sm font-sans tracking-widest tabular-nums"
          >
            {String(count).padStart(3, '0')}
          </motion.span>

          {phase === 1 && (
            <motion.span
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="text-background/50 text-[10px] tracking-[0.3em] uppercase font-sans"
            >
              Welcome
            </motion.span>
          )}
        </div>
      </div>

      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
      >
        <motion.div
          animate={{ y: [0, 5, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          className="w-[1px] h-6 bg-background/15 mx-auto"
        />
      </motion.div>
    </motion.div>
  )
}
