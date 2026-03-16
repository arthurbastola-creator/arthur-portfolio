import { useEffect, useRef, useState } from 'react'
import { motion, useInView, AnimatePresence } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function PortfolioGrid({ id, title, subtitle, items }) {
  const sectionRef = useRef(null)
  const titleRef = useRef(null)
  const [hoveredId, setHoveredId] = useState(null)
  const [lightbox, setLightbox] = useState(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(titleRef.current, {
        y: 40,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: { trigger: titleRef.current, start: 'top 85%' },
      })
    })
    return () => ctx.revert()
  }, [])

  useEffect(() => {
    if (lightbox) {
      document.body.style.overflow = 'hidden'
      const onKey = (e) => { if (e.key === 'Escape') setLightbox(null) }
      window.addEventListener('keydown', onKey)
      return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey) }
    }
  }, [lightbox])

  return (
    <section id={id} ref={sectionRef} className="py-16 md:py-28 section-padding">
      <div className="max-w-6xl mx-auto">
        <div ref={titleRef} className="mb-10 md:mb-16 flex items-end justify-between gap-4">
          <div>
            <span className="text-[10px] tracking-[0.3em] uppercase text-muted/50 font-sans block mb-3">/ {title}</span>
            <h2 className="text-2xl md:text-4xl font-display font-extrabold text-primary leading-[0.95]">{title}</h2>
          </div>
          {subtitle && <p className="text-muted text-sm font-sans hidden md:block max-w-xs text-right">{subtitle}</p>}
        </div>

        <div className="columns-2 md:columns-3 gap-3 md:gap-4">
          {items.map((item, i) => (
            <GridItem
              key={item.id}
              item={item}
              index={i}
              isHovered={hoveredId === item.id}
              otherHovered={hoveredId !== null && hoveredId !== item.id}
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => item.file && setLightbox(item)}
            />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-10"
            onClick={() => setLightbox(null)}
            style={{ cursor: 'auto' }}
          >
            <div className="absolute inset-0 bg-primary/90 backdrop-blur-xl" />
            <button
              onClick={() => setLightbox(null)}
              className="absolute top-6 right-6 md:top-8 md:right-8 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors z-10"
              style={{ cursor: 'pointer' }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 max-w-4xl w-full max-h-[85vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={lightbox.file}
                alt={lightbox.title}
                className="w-full h-full object-contain rounded-lg"
              />
              <div className="mt-4 flex items-start justify-between">
                <div>
                  <h3 className="text-sm font-sans font-medium text-white">{lightbox.title}</h3>
                  <p className="text-xs text-white/50 font-sans mt-0.5">{lightbox.subtitle}</p>
                </div>
                <span className="text-xs text-white/30 font-sans tabular-nums">{lightbox.year}</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

function GridItem({ item, index, isHovered, otherHovered, onMouseEnter, onMouseLeave, onClick }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-60px' })

  return (
    <motion.div
      ref={ref}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={onClick}
      data-cursor="view"
      style={{
        opacity: isInView ? 1 : 0,
        transform: isInView ? 'translateY(0)' : 'translateY(40px)',
        transition: `all 0.7s cubic-bezier(0.16, 1, 0.3, 1) ${index * 0.08}s`,
      }}
      className="group relative mb-3 md:mb-4 break-inside-avoid"
    >
      <div
        className="relative rounded-lg overflow-hidden bg-border/10"
        style={{
          transform: isHovered ? 'scale(0.98)' : otherHovered ? 'scale(0.97)' : 'scale(1)',
          opacity: otherHovered ? 0.4 : 1,
          transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {item.file ? (
          <img src={item.file} alt={item.title} className="w-full block" loading="lazy" />
        ) : (
          <div className="aspect-[4/3] flex items-center justify-center">
            <span className="text-primary/10 text-5xl font-display font-extrabold">{String(item.id).padStart(2, '0')}</span>
          </div>
        )}
        <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/5 transition-colors duration-500" />
        <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/50 to-transparent translate-y-full group-hover:translate-y-0 transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]">
          <p className="text-xs font-sans font-medium text-white truncate">{item.title}</p>
          <p className="text-[10px] text-white/60 font-sans truncate">{item.subtitle}</p>
        </div>
      </div>
    </motion.div>
  )
}
