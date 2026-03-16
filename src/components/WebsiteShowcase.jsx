import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'

export default function WebsiteShowcase({ id, title, subtitle, items, showLink }) {
  const titleRef = useRef(null)
  const titleInView = useInView(titleRef, { once: true, margin: '-100px' })

  if (!items || items.length === 0) return null

  return (
    <section id={id} className="py-16 md:py-28 section-padding">
      <div className="max-w-6xl mx-auto">
        <div ref={titleRef} className="mb-10 md:mb-16 flex items-end justify-between gap-4">
          <div>
            <motion.span
              initial={{ opacity: 0 }}
              animate={titleInView ? { opacity: 1 } : {}}
              transition={{ duration: 0.6 }}
              className="text-[10px] tracking-[0.3em] uppercase text-muted/50 font-sans block mb-3"
            >
              / {title}
            </motion.span>
            <motion.h2
              initial={{ y: 40, opacity: 0 }}
              animate={titleInView ? { y: 0, opacity: 1 } : {}}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="text-2xl md:text-4xl font-display font-extrabold text-primary leading-[0.95]"
            >
              {title}
            </motion.h2>
          </div>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={titleInView ? { y: 0, opacity: 1 } : {}}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="text-muted text-sm font-sans hidden md:block max-w-xs text-right"
          >
            {subtitle}
          </motion.p>
        </div>

        <div className="flex flex-col gap-10 md:gap-14">
          {items.map((item, i) => (
            <WebsiteCard key={item.id} item={item} index={i} showLink={showLink} />
          ))}
        </div>
      </div>
    </section>
  )
}

function WebsiteCard({ item, index, showLink }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-60px' })

  const liveUrl = item.url && item.url !== '#' ? item.url : null
  const displayUrl = liveUrl || `${item.title?.toLowerCase().replace(/\s+/g, '').replace(/[—–-]/g, '')}.com`

  const handleClick = () => {
    if (liveUrl) window.open(liveUrl, '_blank', 'noopener,noreferrer')
  }

  return (
    <motion.div
      ref={ref}
      style={{
        opacity: isInView ? 1 : 0,
        transform: isInView ? 'translateY(0)' : 'translateY(50px)',
        transition: `all 0.8s cubic-bezier(0.16, 1, 0.3, 1) ${index * 0.1}s`,
      }}
    >
      <div
        onClick={handleClick}
        data-cursor={liveUrl ? 'visit' : 'view'}
        className={`rounded-lg overflow-hidden border border-border/60 bg-white shadow-[0_4px_40px_-10px_rgba(0,0,0,0.06)] ${liveUrl ? 'cursor-none' : ''}`}
      >
        <div className="flex items-center gap-2 px-3 py-2 border-b border-border/60 bg-background">
          <div className="flex gap-1.5">
            <div className="w-2 h-2 rounded-full bg-red-400/50" />
            <div className="w-2 h-2 rounded-full bg-yellow-400/50" />
            <div className="w-2 h-2 rounded-full bg-green-400/50" />
          </div>
          <div className="flex-1 flex justify-center">
            <div className="bg-border/40 rounded px-3 py-0.5 text-[10px] text-muted/60 font-sans max-w-[200px] w-full text-center truncate">
              {displayUrl}
            </div>
          </div>
          {liveUrl && (
            <span className="text-[9px] text-muted/40 font-sans tracking-wider uppercase hidden sm:block">
              ↗ Live
            </span>
          )}
        </div>

        <div className="relative overflow-hidden group aspect-[2/1] bg-border/10">
          {item.file ? (
            <img src={item.file} alt={item.title} className="w-full h-full object-cover object-top block" loading="lazy" />
          ) : (
            <div className="w-full h-full bg-border/20 flex items-center justify-center">
              <span className="text-primary/10 text-4xl md:text-6xl font-display font-extrabold">{item.title?.split(' ')[0]}</span>
            </div>
          )}

          <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/5 transition-colors duration-500 flex items-center justify-center">
            <span className="text-[10px] font-sans tracking-widest uppercase text-primary/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded-full">
              {liveUrl ? 'Visit Site ↗' : 'View'}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-start justify-between mt-4">
        <div>
          <h3 className="text-sm md:text-base font-display font-bold text-primary leading-tight">{item.title}</h3>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span className="text-xs text-muted font-sans">{item.subtitle}</span>
            {item.tech && (
              <>
                <span className="w-0.5 h-0.5 rounded-full bg-muted/30" />
                <span className="text-xs text-muted/60 font-sans">{item.tech}</span>
              </>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[10px] text-muted/50 font-sans tabular-nums">{item.year}</span>
          {showLink && liveUrl && (
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-primary font-sans link-hover"
            >
              Visit ↗
            </a>
          )}
        </div>
      </div>
    </motion.div>
  )
}
