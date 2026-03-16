import { useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { Link } from 'react-router-dom'
import MagneticButton from './MagneticButton'

const PROCESS_STEPS = [
  { num: '01', title: 'You Reach Out', desc: 'Tell me what you need. I read every message.' },
  { num: '02', title: 'We Strategize', desc: 'Quick call to align on what you want.' },
  { num: '03', title: 'I Create', desc: 'Design and build until it\'s right.' },
  { num: '04', title: 'You Grow', desc: 'Launch it, see what works, improve.' },
]

export default function Contact() {
  const sectionRef = useRef(null)
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' })
  const [copied, setCopied] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  const email = 'mail@prabachan.com'

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim()) return
    setSending(true)
    setError('')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to send')
      setSent(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <section id="contact" ref={sectionRef} className="py-16 md:py-28 section-padding relative">
      <div className="absolute top-0 left-[clamp(1.5rem,5vw,6rem)] right-[clamp(1.5rem,5vw,6rem)] h-[1px] bg-border" />

      <div className="max-w-6xl mx-auto mb-12 md:mb-20">
        <motion.span
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6 }}
          className="text-[10px] tracking-[0.3em] uppercase text-muted/50 font-sans block mb-6"
        >
          / Get in touch
        </motion.span>

        <div className="overflow-hidden">
          <motion.h2
            initial={{ y: '100%' }}
            animate={isInView ? { y: '0%' } : {}}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="text-3xl md:text-5xl font-display font-extrabold text-primary leading-[0.95]"
          >
            Let&apos;s work
          </motion.h2>
        </div>
        <div className="overflow-hidden">
          <motion.h2
            initial={{ y: '100%' }}
            animate={isInView ? { y: '0%' } : {}}
            transition={{ duration: 1, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="text-3xl md:text-5xl font-display font-extrabold text-muted/20 leading-[0.95]"
          >
            together.
          </motion.h2>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ delay: 0.4, duration: 0.8 }}
        className="max-w-6xl mx-auto mb-10 md:mb-16"
      >
        <div className="flex flex-wrap items-center gap-3 mb-8">
          <span className="inline-flex items-center gap-2 text-xs font-sans tracking-wide text-primary border border-border rounded-full px-4 py-2">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            Available for projects
          </span>
          <span className="inline-flex items-center gap-2 text-xs font-sans tracking-wide text-muted border border-border rounded-full px-4 py-2">
            Avg. reply: under 2 hours
          </span>
          <span className="inline-flex items-center gap-2 text-xs font-sans tracking-wide text-muted border border-border rounded-full px-4 py-2">
            Based in Nepal · Works globally
          </span>
        </div>

        <MagneticButton>
          <button
            onClick={copyEmail}
            data-cursor="copy"
            className="text-xl md:text-3xl font-display font-bold text-primary hover:text-muted transition-colors duration-300 relative"
          >
            {email}
            <motion.span
              initial={false}
              animate={{ opacity: copied ? 1 : 0, y: copied ? -10 : 10 }}
              className="absolute -top-7 left-0 text-xs text-muted font-sans tracking-wider uppercase"
            >
              Copied!
            </motion.span>
          </button>
        </MagneticButton>
      </motion.div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.5, duration: 0.8 }}
        >
          <h3 className="text-xs tracking-[0.3em] uppercase text-muted/60 font-sans mb-8">
            What happens next
          </h3>
          <div className="space-y-0">
            {PROCESS_STEPS.map((step, i) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, x: -20 }}
                animate={isInView ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: 0.6 + i * 0.1, duration: 0.6 }}
                className="flex gap-5 py-5 border-b border-border/50 group"
              >
                <span className="text-xs text-muted/30 font-sans tabular-nums pt-1 shrink-0">{step.num}</span>
                <div>
                  <h4 className="text-base font-sans font-medium text-primary mb-1 group-hover:translate-x-1 transition-transform duration-300">
                    {step.title}
                  </h4>
                  <p className="text-sm text-muted font-sans leading-relaxed">{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : {}}
            transition={{ delay: 1.1, duration: 0.8 }}
            className="mt-10"
          >
            <Link
              to="/start-project"
              className="inline-flex items-center gap-2 text-sm font-sans text-primary border border-primary rounded-full px-7 py-3.5 hover:bg-primary hover:text-background transition-all duration-300 font-medium"
            >
              Start a project →
            </Link>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.6, duration: 0.8 }}
        >
          <h3 className="text-xs tracking-[0.3em] uppercase text-muted/60 font-sans mb-8">
            Quick message
          </h3>

          {sent ? (
            <div className="flex flex-col items-center justify-center text-center py-16 border border-border rounded-2xl">
              <div className="w-14 h-14 rounded-full bg-primary/5 flex items-center justify-center mb-6">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <h3 className="text-xl font-display font-bold text-primary mb-2">Message sent!</h3>
              <p className="text-sm text-muted font-sans">I&apos;ll get back to you within a few hours.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="text-xs font-sans text-muted tracking-wider uppercase block mb-2">Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Your name"
                  className="w-full bg-transparent border-b border-border py-3 text-primary font-sans text-base outline-none focus:border-primary transition-colors placeholder:text-muted/30"
                />
              </div>
              <div>
                <label className="text-xs font-sans text-muted tracking-wider uppercase block mb-2">Email *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="your@email.com"
                  className="w-full bg-transparent border-b border-border py-3 text-primary font-sans text-base outline-none focus:border-primary transition-colors placeholder:text-muted/30"
                />
              </div>
              <div>
                <label className="text-xs font-sans text-muted tracking-wider uppercase block mb-2">Message</label>
                <textarea
                  value={form.message}
                  onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                  placeholder="Tell me what you're thinking..."
                  rows={4}
                  className="w-full bg-transparent border-b border-border py-3 text-primary font-sans text-base outline-none focus:border-primary transition-colors placeholder:text-muted/30 resize-none"
                />
              </div>

              {error && <p className="text-red-500 text-sm font-sans">{error}</p>}

              <button
                type="submit"
                disabled={sending}
                className="w-full sm:w-auto px-10 py-3.5 bg-primary text-background rounded-full text-sm font-sans font-medium hover:bg-primary/90 transition-all duration-300 disabled:opacity-50"
              >
                {sending ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={isInView ? { opacity: 1 } : {}}
        transition={{ delay: 1, duration: 1 }}
        className="absolute bottom-12 right-[clamp(1.5rem,5vw,6rem)] hidden xl:block"
      >
        <span className="text-[12rem] font-display font-extrabold text-primary/[0.02] leading-none select-none">
          P.
        </span>
      </motion.div>
    </section>
  )
}
