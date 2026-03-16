import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const words = ['Design', 'Develop', 'Create', 'Brand', 'Innovate', 'Build']

export default function MarqueeStrip() {
  const containerRef = useRef(null)
  const row1Ref = useRef(null)
  const row2Ref = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      let xPercent1 = 0
      let xPercent2 = 0
      let direction = -1

      const animate = () => {
        xPercent1 += 0.04 * direction
        xPercent2 -= 0.04 * direction
        if (xPercent1 < -100) xPercent1 = 0
        if (xPercent1 > 0) xPercent1 = -100
        if (xPercent2 < -100) xPercent2 = 0
        if (xPercent2 > 0) xPercent2 = -100
        if (row1Ref.current) gsap.set(row1Ref.current, { xPercent: xPercent1 })
        if (row2Ref.current) gsap.set(row2Ref.current, { xPercent: xPercent2 })
        requestAnimationFrame(animate)
      }

      requestAnimationFrame(animate)

      ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const velocity = self.getVelocity()
          const clampedVel = gsap.utils.clamp(-30, 30, velocity / 200)

          gsap.to([row1Ref.current, row2Ref.current], {
            skewX: clampedVel * 0.3,
            duration: 0.3,
          })
          direction = self.direction === 1 ? -1 : 1
        },
      })
    })

    return () => ctx.revert()
  }, [])

  const repeatedWords = [...words, ...words, ...words, ...words]
  const separator = (
    <span className="inline-block w-2 h-2 rounded-full bg-primary/15 mx-6 md:mx-10 shrink-0" />
  )

  return (
    <section ref={containerRef} className="py-8 md:py-12 overflow-hidden border-y border-border">
      <div className="flex whitespace-nowrap mb-4">
        <div ref={row1Ref} className="flex shrink-0">
          {repeatedWords.map((word, i) => (
            <span key={i} className="flex items-center shrink-0">
              <span className="text-2xl md:text-4xl font-display font-extrabold text-primary/[0.07] uppercase tracking-tight">
                {word}
              </span>
              {separator}
            </span>
          ))}
        </div>
      </div>

      <div className="flex whitespace-nowrap">
        <div ref={row2Ref} className="flex shrink-0">
          {[...repeatedWords].reverse().map((word, i) => (
            <span key={i} className="flex items-center shrink-0">
              <span className="text-2xl md:text-4xl font-display font-extrabold text-primary/[0.04] uppercase tracking-tight">
                {word}
              </span>
              {separator}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
