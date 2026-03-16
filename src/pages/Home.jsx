import { useState, useEffect } from 'react'
import { AnimatePresence } from 'framer-motion'
import Preloader from '../components/Preloader'
import SmoothScroll from '../components/SmoothScroll'
import GrainOverlay from '../components/GrainOverlay'
import Navbar from '../components/Navbar'
import Hero from '../components/Hero'
import MarqueeStrip from '../components/MarqueeStrip'
import PortfolioGrid from '../components/PortfolioGrid'
import LogoShowcase from '../components/LogoShowcase'
import VideoSection from '../components/VideoSection'
import WebsiteShowcase from '../components/WebsiteShowcase'
import Contact from '../components/Contact'
import Footer from '../components/Footer'
import StickyStartCTA from '../components/StickyStartCTA'

export default function Home() {
  const [loading, setLoading] = useState(() => !sessionStorage.getItem('preloaded'))
  const [portfolio, setPortfolio] = useState({
    posts: [],
    logos: [],
    videos: [],
    websites: [],
    'real-websites': [],
  })

  useEffect(() => {
    fetch('/api/portfolio')
      .then((r) => r.json())
      .then((items) => {
        const grouped = { posts: [], logos: [], videos: [], websites: [], 'real-websites': [] }
        items.forEach((item) => {
          if (grouped[item.category]) grouped[item.category].push(item)
        })
        setPortfolio(grouped)
      })
      .catch(() => {})
  }, [])

  return (
    <>
      <AnimatePresence mode="wait">
        {loading && <Preloader key="preloader" onComplete={() => { sessionStorage.setItem('preloaded', '1'); setLoading(false) }} />}
      </AnimatePresence>

      {!loading && (
        <>
          <GrainOverlay />
          <StickyStartCTA />
          <SmoothScroll>
            <Navbar />
            <main>
              <Hero />
              <MarqueeStrip />
              {portfolio.posts.length > 0 && (
                <PortfolioGrid
                  id="posts"
                  title="Post Designs"
                  subtitle="Social media that stops the scroll"
                  items={portfolio.posts}
                />
              )}
              {portfolio.logos.length > 0 && (
                <LogoShowcase items={portfolio.logos} />
              )}
              {portfolio.videos.length > 0 && (
                <VideoSection items={portfolio.videos} />
              )}
              {portfolio.websites.length > 0 && (
                <WebsiteShowcase
                  id="websites"
                  title="Website & Store Design"
                  subtitle="Digital storefronts that convert"
                  items={portfolio.websites}
                />
              )}
              {portfolio['real-websites'].length > 0 && (
                <WebsiteShowcase
                  id="real-sites"
                  title="Live Websites"
                  subtitle="Real projects, real results"
                  items={portfolio['real-websites']}
                  showLink
                />
              )}
              <Contact />
            </main>
            <Footer />
          </SmoothScroll>
        </>
      )}
    </>
  )
}
