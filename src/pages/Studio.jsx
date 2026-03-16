import { useState, useEffect, useCallback } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import PortfolioManager from '../components/PortfolioManager'
import SiteSettings from '../components/SiteSettings'
import ServicesManager from '../components/ServicesManager'

const STATUS_COLORS = {
  new: 'bg-blue-100 text-blue-700',
  read: 'bg-gray-100 text-gray-600',
  replied: 'bg-green-100 text-green-700',
  archived: 'bg-yellow-100 text-yellow-700',
  in_progress: 'bg-purple-100 text-purple-700',
  quoted: 'bg-orange-100 text-orange-700',
  completed: 'bg-emerald-100 text-emerald-700',
}

const PROJECT_STATUSES = ['new', 'in_progress', 'quoted', 'completed', 'archived']
const CONTACT_STATUSES = ['new', 'read', 'replied', 'archived']

export default function Studio() {
  const navigate = useNavigate()
  const [tab, setTab] = useState('portfolio')
  const [stats, setStats] = useState(null)
  const [projects, setProjects] = useState([])
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [expandedId, setExpandedId] = useState(null)

  const token = localStorage.getItem('token')

  const headers = useCallback(() => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }), [token])

  useEffect(() => {
    if (!token) { navigate('/login'); return }
    fetchAll()
  }, [token, navigate])

  const fetchAll = async () => {
    setLoading(true)
    try {
      const [statsRes, projRes, contRes] = await Promise.all([
        fetch('/api/projects/stats', { headers: headers() }),
        fetch('/api/projects', { headers: headers() }),
        fetch('/api/contact', { headers: headers() }),
      ])

      if (statsRes.status === 401) { logout(); return }

      setStats(await statsRes.json())
      setProjects(await projRes.json())
      setContacts(await contRes.json())
    } catch {
    } finally {
      setLoading(false)
    }
  }

  const updateStatus = async (type, id, status) => {
    const endpoint = type === 'project' ? '/api/projects' : '/api/contact'
    await fetch(`${endpoint}/${id}`, {
      method: 'PATCH',
      headers: headers(),
      body: JSON.stringify({ status }),
    })
    fetchAll()
  }

  const deleteItem = async (type, id) => {
    if (!confirm('Delete this item?')) return
    const endpoint = type === 'project' ? '/api/projects' : '/api/contact'
    await fetch(`${endpoint}/${id}`, { method: 'DELETE', headers: headers() })
    fetchAll()
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  const formatDate = (d) => {
    if (!d) return ''
    const date = new Date(d)
    if (isNaN(date.getTime())) return ''
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  if (loading && !stats) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border section-padding py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/" className="text-primary font-display font-bold text-lg tracking-tight">
              Prabachan<span className="text-muted">.</span>
            </Link>
            <span className="text-xs tracking-widest uppercase text-muted/50 font-sans hidden sm:block">
              Studio
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={fetchAll}
              className="text-xs text-muted hover:text-primary transition-colors font-sans"
              title="Refresh"
            >
              ↻ Refresh
            </button>
            <button
              onClick={logout}
              className="text-xs text-muted hover:text-red-500 transition-colors font-sans"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="section-padding py-8 max-w-6xl mx-auto">
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
            <StatCard label="Total Projects" value={stats.total_projects} />
            <StatCard label="New Projects" value={stats.new_projects} highlight />
            <StatCard label="Total Messages" value={stats.total_contacts} />
            <StatCard label="This Week" value={stats.projects_this_week + stats.contacts_this_week} />
          </div>
        )}

        <div className="flex gap-1 mb-8 border-b border-border overflow-x-auto">
          {[
            { id: 'portfolio', label: 'Portfolio', count: null },
            { id: 'projects', label: 'Project Inquiries', count: projects.length },
            { id: 'contacts', label: 'Messages', count: contacts.length },
            { id: 'services', label: 'Services & Pricing', count: null },
            { id: 'settings', label: 'Settings', count: null },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-5 py-3 text-sm font-sans transition-all duration-200 border-b-2 -mb-[1px] ${
                tab === t.id
                  ? 'text-primary border-primary font-medium'
                  : 'text-muted border-transparent hover:text-primary'
              }`}
            >
              {t.label}
              {t.count !== null && <span className="ml-2 text-xs text-muted/50">{t.count}</span>}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {tab === 'portfolio' && (
            <motion.div
              key="portfolio"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <PortfolioManager token={token} />
            </motion.div>
          )}

          {tab === 'projects' && (
            <motion.div
              key="projects"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {projects.length === 0 ? (
                <EmptyState text="No project inquiries yet." />
              ) : (
                <div className="space-y-3">
                  {projects.map((p) => (
                    <div key={p.id} className="border border-border rounded-xl overflow-hidden">
                      <button
                        onClick={() => setExpandedId(expandedId === `p-${p.id}` ? null : `p-${p.id}`)}
                        className="w-full text-left p-5 flex items-start justify-between gap-4 hover:bg-primary/[0.01] transition-colors"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-3 flex-wrap mb-1">
                            <span className="font-sans font-medium text-primary text-sm">{p.name}</span>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-sans font-medium ${STATUS_COLORS[p.status]}`}>
                              {p.status.replace('_', ' ')}
                            </span>
                          </div>
                          <p className="text-xs text-muted font-sans truncate">{p.email}</p>
                        </div>
                        <span className="text-xs text-muted/50 font-sans whitespace-nowrap">{formatDate(p.created_at)}</span>
                      </button>

                      <AnimatePresence>
                        {expandedId === `p-${p.id}` && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            <div className="px-5 pb-5 border-t border-border/50 pt-4 space-y-4">
                              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                <div>
                                  <span className="text-[10px] tracking-[0.15em] uppercase text-muted/50 block mb-1 font-sans">Client type</span>
                                  <span className="font-sans text-primary capitalize text-sm">{p.client_type || ''}</span>
                                </div>
                                <div>
                                  <span className="text-[10px] tracking-[0.15em] uppercase text-muted/50 block mb-1 font-sans">Phone</span>
                                  <span className="font-sans text-primary text-sm">{p.phone || ''}</span>
                                  {p.whatsapp && p.whatsapp !== p.phone && (
                                    <span className="text-[10px] text-muted/40 font-sans block">WhatsApp: {p.whatsapp}</span>
                                  )}
                                </div>
                                <div>
                                  <span className="text-[10px] tracking-[0.15em] uppercase text-muted/50 block mb-1 font-sans">Budget</span>
                                  <span className="font-sans text-primary text-sm">{p.budget || ''}</span>
                                  {p.budget_tier && (
                                    <span className="ml-2 text-[10px] px-2 py-0.5 rounded-full bg-primary/5 text-primary/60 font-sans">{p.budget_tier}</span>
                                  )}
                                </div>
                                <div>
                                  <span className="text-[10px] tracking-[0.15em] uppercase text-muted/50 block mb-1 font-sans">Timeline</span>
                                  <span className="font-sans text-primary text-sm capitalize">{p.timeline || ''}</span>
                                  {p.timeline_note && (
                                    <span className="text-[10px] text-muted/40 font-sans ml-1">({p.timeline_note})</span>
                                  )}
                                </div>
                              </div>

                              {(p.complexity || p.estimated_range) && (
                                <div className="flex flex-wrap gap-3 text-xs">
                                  {p.complexity && (
                                    <span className="px-3 py-1 rounded-full bg-primary/5 text-primary/60 font-sans">
                                      Complexity: {p.complexity}
                                    </span>
                                  )}
                                  {p.estimated_range && (
                                    <span className="px-3 py-1 rounded-full bg-primary/5 text-primary/60 font-sans">
                                      Estimated: {p.estimated_range}
                                    </span>
                                  )}
                                </div>
                              )}

                              <div>
                                <span className="text-[10px] tracking-[0.15em] uppercase text-muted/50 block mb-2 font-sans">Services</span>
                                {(() => {
                                  let breakdown = []
                                  try { breakdown = p.service_breakdown ? JSON.parse(p.service_breakdown) : [] } catch {}
                                  if (breakdown.length > 0) {
                                    return (
                                      <div className="space-y-2">
                                        {breakdown.map((svc, i) => (
                                          <div key={i} className="rounded-lg border border-border/40 p-3">
                                            <div className="flex items-center justify-between mb-1">
                                              <span className="text-xs font-sans font-semibold text-primary">{svc.label}</span>
                                              {svc.tier_name && (
                                                <span className="text-[10px] text-muted/50 font-sans">{svc.tier_name} {svc.tier_range}</span>
                                              )}
                                            </div>
                                            {svc.tier_includes?.length > 0 && (
                                              <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1">
                                                {svc.tier_includes.map((item, idx) => (
                                                  <span key={idx} className="text-[11px] text-muted/50 font-sans flex items-center gap-1">
                                                    <span className="text-green-500/60 text-[8px]">●</span> {item}
                                                  </span>
                                                ))}
                                              </div>
                                            )}
                                          </div>
                                        ))}
                                      </div>
                                    )
                                  }
                                  const types = (() => { try { return JSON.parse(p.project_types) } catch { return [] } })()
                                  return <span className="font-sans text-primary text-sm">{types.join(', ') || ''}</span>
                                })()}
                              </div>

                              {p.message && (
                                <div>
                                  <span className="text-[10px] tracking-[0.15em] uppercase text-muted/50 block mb-1 font-sans">Message</span>
                                  <p className="font-sans text-primary text-sm whitespace-pre-wrap">{p.message}</p>
                                </div>
                              )}

                              <div className="flex items-center gap-2 pt-2 flex-wrap">
                                {PROJECT_STATUSES.map((s) => (
                                  <button
                                    key={s}
                                    onClick={() => updateStatus('project', p.id, s)}
                                    className={`text-[10px] px-3 py-1 rounded-full font-sans transition-all border ${
                                      p.status === s
                                        ? 'border-primary bg-primary text-background'
                                        : 'border-border text-muted hover:border-primary/30'
                                    }`}
                                  >
                                    {s.replace('_', ' ')}
                                  </button>
                                ))}
                                <button
                                  onClick={() => deleteItem('project', p.id)}
                                  className="text-[10px] px-3 py-1 rounded-full font-sans text-red-400 hover:text-red-600 border border-red-200 hover:border-red-400 transition-all ml-auto"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {tab === 'contacts' && (
            <motion.div
              key="contacts"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {contacts.length === 0 ? (
                <EmptyState text="No messages yet." />
              ) : (
                <div className="space-y-3">
                  {contacts.map((c) => (
                    <div key={c.id} className="border border-border rounded-xl overflow-hidden">
                      <button
                        onClick={() => setExpandedId(expandedId === `c-${c.id}` ? null : `c-${c.id}`)}
                        className="w-full text-left p-5 flex items-start justify-between gap-4 hover:bg-primary/[0.01] transition-colors"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-3 flex-wrap mb-1">
                            <span className="font-sans font-medium text-primary text-sm">{c.name}</span>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-sans font-medium ${STATUS_COLORS[c.status]}`}>
                              {c.status}
                            </span>
                          </div>
                          <p className="text-xs text-muted font-sans truncate">{c.message || 'No message'}</p>
                        </div>
                        <span className="text-xs text-muted/50 font-sans whitespace-nowrap">{formatDate(c.created_at)}</span>
                      </button>

                      <AnimatePresence>
                        {expandedId === `c-${c.id}` && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            <div className="px-5 pb-5 border-t border-border/50 pt-4 space-y-3">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                <div>
                                  <span className="text-xs text-muted block mb-1">Email</span>
                                  <a href={`mailto:${c.email}`} className="font-sans text-primary link-hover">{c.email}</a>
                                </div>
                                <div>
                                  <span className="text-xs text-muted block mb-1">Received</span>
                                  <span className="font-sans text-primary">{formatDate(c.created_at)}</span>
                                </div>
                              </div>
                              {c.message && (
                                <div>
                                  <span className="text-xs text-muted block mb-1">Message</span>
                                  <p className="font-sans text-primary text-sm whitespace-pre-wrap">{c.message}</p>
                                </div>
                              )}
                              <div className="flex items-center gap-2 pt-2 flex-wrap">
                                {CONTACT_STATUSES.map((s) => (
                                  <button
                                    key={s}
                                    onClick={() => updateStatus('contact', c.id, s)}
                                    className={`text-[10px] px-3 py-1 rounded-full font-sans transition-all border ${
                                      c.status === s
                                        ? 'border-primary bg-primary text-background'
                                        : 'border-border text-muted hover:border-primary/30'
                                    }`}
                                  >
                                    {s}
                                  </button>
                                ))}
                                <button
                                  onClick={() => deleteItem('contact', c.id)}
                                  className="text-[10px] px-3 py-1 rounded-full font-sans text-red-400 hover:text-red-600 border border-red-200 hover:border-red-400 transition-all ml-auto"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {tab === 'services' && (
            <motion.div
              key="services"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <ServicesManager token={token} />
            </motion.div>
          )}

          {tab === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <SiteSettings token={token} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

function StatCard({ label, value, highlight }) {
  return (
    <div className={`rounded-xl border p-5 ${highlight ? 'border-primary/20 bg-primary/[0.02]' : 'border-border'}`}>
      <span className="text-xs text-muted font-sans tracking-wider uppercase block mb-2">{label}</span>
      <span className="text-3xl font-display font-extrabold text-primary">{value}</span>
    </div>
  )
}

function EmptyState({ text }) {
  return (
    <div className="text-center py-20">
      <div className="w-12 h-12 rounded-full bg-border/30 mx-auto mb-4 flex items-center justify-center">
        <span className="text-muted/40 text-lg">∅</span>
      </div>
      <p className="text-muted text-sm font-sans">{text}</p>
    </div>
  )
}
