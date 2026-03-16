import { useEffect, useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function LogoShowcase({ items }) {
  const sectionRef = useRef(null)
  const trackRef = useRef(null)
  const titleRef = useRef(null)
  const titleInView = useInView(titleRef, { once: true, margin: '-100px' })

  useEffect(() => {
    const ctx = gsap.context(() => {
      const track = trackRef.current
      if (!track || items.length === 0) return

      const totalScroll = track.scrollWidth - window.innerWidth

      gsap.to(track, {
        x: -totalScroll,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: () => `+=${totalScroll}`,
          scrub: 1,
          pin: true,
          anticipatePin: 1,
        },
      })
    })

    return () => ctx.revert()
  }, [items])

  if (items.length === 0) return null

  return (
    <section id="logos" ref={sectionRef} className="h-screen overflow-hidden">
      <div className="h-full flex flex-col justify-center">
        <div ref={titleRef} className="section-padding mb-8">
          <motion.span
            initial={{ opacity: 0 }}
            animate={titleInView ? { opacity: 1 } : {}}
            transition={{ duration: 0.6 }}
            className="text-[10px] tracking-[0.3em] uppercase text-muted/50 font-sans block mb-3"
          >
            / Logo Designs
          </motion.span>
          <motion.h2
            initial={{ y: 40, opacity: 0 }}
            animate={titleInView ? { y: 0, opacity: 1 } : {}}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="text-2xl md:text-4xl font-display font-extrabold text-primary leading-[0.95]"
          >
            Logo Designs
          </motion.h2>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={titleInView ? { y: 0, opacity: 1 } : {}}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="text-muted text-sm mt-3 font-sans max-w-xs"
          >
            Identities that leave a mark
          </motion.p>
        </div>

        <div ref={trackRef} className="flex gap-5 pl-[clamp(1.5rem,5vw,6rem)] pr-16 items-center">
          {items.map((logo, i) => (
            <LogoCard key={logo.id} logo={logo} index={i} />
          ))}
          <div className="shrink-0 w-[200px] flex items-center justify-center">
            <p className="text-muted text-sm font-sans text-center">
              More in the vault.
              <br />
              <button
                onClick={() => document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' })}
                className="text-primary link-hover mt-1.5 inline-block text-xs"
              >
                Let&apos;s talk →
              </button>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

function LogoCard({ logo }) {
  const ref = useRef(null)

  const handleMouseMove = (e) => {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    ref.current.style.transform = `perspective(800px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) scale(1.02)`
  }

  const handleMouseLeave = () => {
    if (ref.current) ref.current.style.transform = 'perspective(800px) rotateY(0deg) rotateX(0deg) scale(1)'
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      data-cursor="view"
      className="shrink-0 w-[200px] md:w-[260px] transition-transform duration-300 ease-out"
    >
      <div className="aspect-square rounded-xl overflow-hidden relative group bg-border/10">
        {logo.file ? (
          <img
            src={logo.file}
            alt={logo.title}
            className="w-full h-full object-contain p-6"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-primary/15 text-4xl font-display font-extrabold">
              {logo.title?.[0]}
            </span>
          </div>
        )}

        <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] bg-gradient-to-t from-white/90 to-transparent">
          <p className="text-xs font-sans font-medium text-primary">{logo.title}</p>
          <p className="text-[10px] text-muted font-sans mt-0.5">{logo.subtitle}</p>
        </div>
      </div>
    </div>
  )
}
