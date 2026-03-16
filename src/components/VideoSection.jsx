import { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'

export default function VideoSection({ items }) {
  const titleRef = useRef(null)
  const titleInView = useInView(titleRef, { once: true, margin: '-100px' })

  if (!items || items.length === 0) return null

  return (
    <section id="videos" className="py-16 md:py-28 section-padding">
      <div className="max-w-6xl mx-auto">
        <div ref={titleRef} className="mb-10 md:mb-16 flex items-end justify-between gap-4">
          <div>
            <motion.span
              initial={{ opacity: 0 }}
              animate={titleInView ? { opacity: 1 } : {}}
              transition={{ duration: 0.6 }}
              className="text-[10px] tracking-[0.3em] uppercase text-muted/50 font-sans block mb-3"
            >
              / Video & Ad Design
            </motion.span>
            <motion.h2
              initial={{ y: 40, opacity: 0 }}
              animate={titleInView ? { y: 0, opacity: 1 } : {}}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="text-2xl md:text-4xl font-display font-extrabold text-primary leading-[0.95]"
            >
              Video & Ad Design
            </motion.h2>
          </div>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={titleInView ? { y: 0, opacity: 1 } : {}}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="text-muted text-sm font-sans hidden md:block max-w-xs text-right"
          >
            Motion that tells stories
          </motion.p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-4">
          {items.map((item, i) => (
            <VideoCard key={item.id} item={item} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}

function VideoCard({ item, index }) {
  const ref = useRef(null)
  const videoRef = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-60px' })
  const [isHovered, setIsHovered] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [showVideo, setShowVideo] = useState(false)

  const isVideoFile = item.fileType === 'video' || /\.(mp4|webm|mov)$/i.test(item.file || '')
  const hasThumbnail = !!item.thumbnail

  const handleMouseEnter = () => {
    setIsHovered(true)
    if (isVideoFile && videoRef.current && showVideo) {
      videoRef.current.play().catch(() => {})
    }
  }

  const handleMouseLeave = () => {
    setIsHovered(false)
    if (isVideoFile && videoRef.current && !isPlaying && showVideo) {
      videoRef.current.pause()
      videoRef.current.currentTime = 0
    }
  }

  const handlePlay = () => {
    if (!isVideoFile) return
    if (hasThumbnail && !showVideo) {
      setShowVideo(true)
      setIsPlaying(true)
      return
    }
    if (!videoRef.current) return
    if (videoRef.current.paused) {
      videoRef.current.play()
      setIsPlaying(true)
    } else {
      videoRef.current.pause()
      setIsPlaying(false)
    }
  }

  useEffect(() => {
    if (showVideo && videoRef.current) {
      videoRef.current.play().catch(() => {})
    }
  }, [showVideo])

  return (
    <motion.div
      ref={ref}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      data-cursor="play"
      style={{
        opacity: isInView ? 1 : 0,
        transform: isInView ? 'translateY(0)' : 'translateY(40px)',
        transition: `all 0.7s cubic-bezier(0.16, 1, 0.3, 1) ${index * 0.1}s`,
      }}
      className="group relative"
    >
      <div
        className="relative rounded-xl overflow-hidden bg-primary/5 cursor-pointer aspect-[9/16]"
        onClick={handlePlay}
      >
        {hasThumbnail && !showVideo && (
          <img src={item.thumbnail} alt={item.title} className="w-full h-full object-cover block" loading="lazy" />
        )}

        {item.file && isVideoFile && (!hasThumbnail || showVideo) && (
          <video
            ref={videoRef}
            src={item.file}
            className="w-full h-full object-cover block"
            muted={!isPlaying}
            loop
            playsInline
            preload={hasThumbnail ? 'none' : 'metadata'}
          />
        )}

        {item.file && !isVideoFile && !hasThumbnail && (
          <img src={item.file} alt={item.title} className="w-full h-full object-cover block" loading="lazy" />
        )}

        {!item.file && !hasThumbnail && (
          <div className="w-full h-full flex items-center justify-center bg-primary">
            <span className="text-background/20 text-3xl font-display font-extrabold">{item.title?.[0]}</span>
          </div>
        )}

        {isVideoFile && !isPlaying && (
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.div
              animate={{ scale: isHovered ? 1.1 : 1 }}
              transition={{ type: 'spring', damping: 15 }}
              className="w-10 h-10 md:w-12 md:h-12 rounded-full border border-white/30 flex items-center justify-center backdrop-blur-sm bg-black/10"
            >
              <svg width="12" height="14" viewBox="0 0 20 24" fill="white" className="ml-0.5">
                <path d="M0 0L20 12L0 24V0Z" />
              </svg>
            </motion.div>
          </div>
        )}

        {item.duration && (
          <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-black/40 backdrop-blur-sm">
            <span className="text-[9px] font-sans tabular-nums text-white">{item.duration}</span>
          </div>
        )}
      </div>

      <div className="mt-2">
        <h3 className="text-xs font-sans font-medium text-primary leading-tight truncate">{item.title}</h3>
        <p className="text-[10px] text-muted mt-0.5 font-sans truncate">{item.subtitle}</p>
      </div>
    </motion.div>
  )
}
