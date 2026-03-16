import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import CustomCursor from './components/CustomCursor'

const Home = lazy(() => import('./pages/Home'))
const StartProject = lazy(() => import('./pages/StartProject'))
const Login = lazy(() => import('./pages/Login'))
const Studio = lazy(() => import('./pages/Studio'))

function Loader() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="w-5 h-5 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
    </div>
  )
}

function useDynamicMeta() {
  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((s) => {
        if (s.site_title) document.title = `${s.site_title} - ${s.site_tagline || ''}`
        const setMeta = (name, content) => {
          if (!content) return
          let el = document.querySelector(`meta[name="${name}"]`) || document.querySelector(`meta[property="${name}"]`)
          if (!el) {
            el = document.createElement('meta')
            el.setAttribute(name.startsWith('og:') ? 'property' : 'name', name)
            document.head.appendChild(el)
          }
          el.setAttribute('content', content)
        }
        setMeta('description', s.meta_description)
        setMeta('keywords', s.meta_keywords)
        setMeta('author', s.meta_author)
        setMeta('theme-color', s.theme_color)
        setMeta('og:title', s.og_title)
        setMeta('og:description', s.og_description)
        if (s.og_image) setMeta('og:image', s.og_image)
        setMeta('og:type', 'website')
        if (s.favicon) {
          let link = document.querySelector('link[rel="icon"]')
          if (!link) {
            link = document.createElement('link')
            link.rel = 'icon'
            document.head.appendChild(link)
          }
          link.href = s.favicon
        }
      })
      .catch(() => {})
  }, [])
}

export default function App() {
  useDynamicMeta()

  return (
    <BrowserRouter>
      <CustomCursor />
      <Suspense fallback={<Loader />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/start-project" element={<StartProject />} />
          <Route path="/login" element={<Login />} />
          <Route path="/studio" element={<Studio />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
