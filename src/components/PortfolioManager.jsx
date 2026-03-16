import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const CATEGORIES = [
  { id: 'posts', label: 'Post Designs' },
  { id: 'logos', label: 'Logo Designs' },
  { id: 'videos', label: 'Videos & Ads' },
  { id: 'websites', label: 'Website Designs' },
  { id: 'real-websites', label: 'Live Websites' },
]

const EMPTY_FORM = {
  category: 'posts',
  title: '',
  subtitle: '',
  year: new Date().getFullYear().toString(),
  duration: '',
  url: '',
  tech: '',
}

export default function PortfolioManager({ token }) {
  const [items, setItems] = useState([])
  const [filter, setFilter] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [thumbnail, setThumbnail] = useState(null)
  const [thumbPreview, setThumbPreview] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef(null)
  const thumbRef = useRef(null)

  const headers = { Authorization: `Bearer ${token}` }

  useEffect(() => { fetchItems() }, [])

  const fetchItems = async () => {
    try {
      const res = await fetch('/api/portfolio', { headers })
      if (res.ok) setItems(await res.json())
    } catch { }
  }

  const filtered = filter === 'all' ? items : items.filter((i) => i.category === filter)

  const openAdd = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setFile(null)
    setPreview(null)
    setThumbnail(null)
    setThumbPreview(null)
    setError('')
    setShowForm(true)
  }

  const openEdit = (item) => {
    setEditingId(item.id)
    setForm({
      category: item.category,
      title: item.title,
      subtitle: item.subtitle || '',
      year: item.year || '',
      duration: item.duration || '',
      url: item.url || '',
      tech: item.tech || '',
    })
    setFile(null)
    setPreview(item.file)
    setThumbnail(null)
    setThumbPreview(item.thumbnail || null)
    setError('')
    setShowForm(true)
  }

  const handleFile = (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    setFile(f)
    if (f.type.startsWith('video/')) {
      setPreview(URL.createObjectURL(f))
    } else {
      const reader = new FileReader()
      reader.onload = () => setPreview(reader.result)
      reader.readAsDataURL(f)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    const f = e.dataTransfer?.files?.[0]
    if (!f) return
    setFile(f)
    if (f.type.startsWith('video/')) {
      setPreview(URL.createObjectURL(f))
    } else {
      const reader = new FileReader()
      reader.onload = () => setPreview(reader.result)
      reader.readAsDataURL(f)
    }
  }

  const handleThumbnail = (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    setThumbnail(f)
    const reader = new FileReader()
    reader.onload = () => setThumbPreview(reader.result)
    reader.readAsDataURL(f)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) { setError('Title is required'); return }
    if (!editingId && !file) { setError('Please upload a file'); return }

    setSaving(true)
    setError('')

    const formData = new FormData()
    Object.entries(form).forEach(([key, val]) => {
      if (val) formData.append(key, val)
    })
    if (file) formData.append('file', file)
    if (thumbnail) formData.append('thumbnail', thumbnail)

    try {
      const endpoint = editingId ? `/api/portfolio/${editingId}` : '/api/portfolio'
      const method = editingId ? 'PATCH' : 'POST'
      const res = await fetch(endpoint, {
        method,
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to save')
      setShowForm(false)
      fetchItems()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this portfolio item?')) return
    await fetch(`/api/portfolio/${id}`, { method: 'DELETE', headers })
    fetchItems()
  }

  const handleDuplicate = async (item) => {
    const formData = new FormData()
    formData.append('category', item.category)
    formData.append('title', `${item.title} (copy)`)
    if (item.subtitle) formData.append('subtitle', item.subtitle)
    if (item.year) formData.append('year', item.year)
    if (item.duration) formData.append('duration', item.duration)
    if (item.url) formData.append('url', item.url)
    if (item.tech) formData.append('tech', item.tech)

    if (item.file) {
      const res = await fetch(item.file)
      const blob = await res.blob()
      const ext = item.file.split('.').pop()
      formData.append('file', blob, `copy.${ext}`)
    }
    if (item.thumbnail) {
      const res = await fetch(item.thumbnail)
      const blob = await res.blob()
      const ext = item.thumbnail.split('.').pop()
      formData.append('thumbnail', blob, `thumb.${ext}`)
    }

    await fetch('/api/portfolio', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    })
    fetchItems()
  }

  const isVideo = (item) => item?.fileType === 'video' || /\.(mp4|webm|mov)$/i.test(item?.file || '')

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div className="flex gap-1.5 flex-wrap">
          <FilterBtn active={filter === 'all'} onClick={() => setFilter('all')}>All</FilterBtn>
          {CATEGORIES.map((c) => (
            <FilterBtn key={c.id} active={filter === c.id} onClick={() => setFilter(c.id)}>
              {c.label}
              <span className="ml-1 opacity-40">{items.filter((i) => i.category === c.id).length}</span>
            </FilterBtn>
          ))}
        </div>
        <button
          onClick={openAdd}
          className="px-5 py-2 bg-primary text-background rounded-full text-sm font-sans font-medium hover:bg-primary/90 transition-all shrink-0"
        >
          + Add Work
        </button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden mb-8"
          >
            <form onSubmit={handleSubmit} className="border border-border rounded-xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-display font-bold text-primary">
                  {editingId ? 'Edit Item' : 'Add New Work'}
                </h3>
                <button type="button" onClick={() => setShowForm(false)} className="text-muted hover:text-primary text-sm">
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-muted font-sans block mb-1.5">Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                    className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm font-sans text-primary outline-none focus:border-primary"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>{c.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs text-muted font-sans block mb-1.5">Year</label>
                  <input
                    type="text"
                    value={form.year}
                    onChange={(e) => setForm((p) => ({ ...p, year: e.target.value }))}
                    className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm font-sans text-primary outline-none focus:border-primary"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs text-muted font-sans block mb-1.5">Title *</label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="e.g. Brand Campaign for Nike"
                    className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm font-sans text-primary outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="text-xs text-muted font-sans block mb-1.5">Subtitle / Label</label>
                  <input
                    type="text"
                    value={form.subtitle}
                    onChange={(e) => setForm((p) => ({ ...p, subtitle: e.target.value }))}
                    placeholder="e.g. Social Media, Brand Identity"
                    className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm font-sans text-primary outline-none focus:border-primary"
                  />
                </div>

                {form.category === 'videos' && (
                  <div>
                    <label className="text-xs text-muted font-sans block mb-1.5">Duration</label>
                    <input
                      type="text"
                      value={form.duration}
                      onChange={(e) => setForm((p) => ({ ...p, duration: e.target.value }))}
                      placeholder="e.g. 0:45"
                      className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm font-sans text-primary outline-none focus:border-primary"
                    />
                  </div>
                )}

                {(form.category === 'websites' || form.category === 'real-websites') && (
                  <div>
                    <label className="text-xs text-muted font-sans block mb-1.5">Tech Stack</label>
                    <input
                      type="text"
                      value={form.tech}
                      onChange={(e) => setForm((p) => ({ ...p, tech: e.target.value }))}
                      placeholder="e.g. Next.js, Shopify"
                      className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm font-sans text-primary outline-none focus:border-primary"
                    />
                  </div>
                )}

                {form.category === 'real-websites' && (
                  <div>
                    <label className="text-xs text-muted font-sans block mb-1.5">Live URL</label>
                    <input
                      type="url"
                      value={form.url}
                      onChange={(e) => setForm((p) => ({ ...p, url: e.target.value }))}
                      placeholder="https://example.com"
                      className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm font-sans text-primary outline-none focus:border-primary"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="text-xs text-muted font-sans block mb-1.5">
                  {form.category === 'videos' ? 'Video File *' : 'Image *'}
                </label>
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDrop}
                  onClick={() => fileRef.current?.click()}
                  className="border-2 border-dashed border-border rounded-xl p-8 text-center hover:border-primary/30 transition-colors cursor-pointer"
                >
                  {preview ? (
                    <div className="max-w-xs mx-auto">
                      {(file?.type?.startsWith('video/') || isVideo({ file: preview })) ? (
                        <video src={preview} className="w-full rounded-lg" controls={false} muted autoPlay loop />
                      ) : (
                        <img src={preview} alt="Preview" className="w-full rounded-lg" />
                      )}
                      <p className="text-xs text-muted mt-2">{file?.name || 'Current file'}. Click to replace</p>
                    </div>
                  ) : (
                    <>
                      <div className="text-3xl text-muted/20 mb-2">↑</div>
                      <p className="text-sm text-muted font-sans">
                        Drag & drop or click to upload
                      </p>
                      <p className="text-xs text-muted/50 font-sans mt-1">
                        JPG, PNG, WebP, SVG, MP4, WebM. Max 200MB
                      </p>
                    </>
                  )}
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleFile}
                  className="hidden"
                />
              </div>

              {form.category === 'videos' && (
                <div>
                  <label className="text-xs text-muted font-sans block mb-1.5">
                    Video Thumbnail (cover image)
                  </label>
                  <div
                    onClick={() => thumbRef.current?.click()}
                    className="border-2 border-dashed border-border rounded-xl p-4 text-center hover:border-primary/30 transition-colors cursor-pointer"
                  >
                    {thumbPreview ? (
                      <div className="max-w-[160px] mx-auto">
                        <img src={thumbPreview} alt="Thumbnail" className="w-full rounded-lg aspect-[9/16] object-cover" />
                        <p className="text-[10px] text-muted mt-1.5">{thumbnail?.name || 'Current thumbnail'}. Click to replace</p>
                      </div>
                    ) : (
                      <>
                        <div className="text-xl text-muted/20 mb-1">🖼</div>
                        <p className="text-xs text-muted font-sans">
                          Upload a cover image for this video
                        </p>
                        <p className="text-[10px] text-muted/50 font-sans mt-0.5">
                          JPG, PNG, WebP. Shown before video plays
                        </p>
                      </>
                    )}
                  </div>
                  <input
                    ref={thumbRef}
                    type="file"
                    accept="image/*"
                    onChange={handleThumbnail}
                    className="hidden"
                  />
                </div>
              )}

              {error && <p className="text-red-500 text-sm font-sans">{error}</p>}

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-5 py-2.5 text-sm font-sans text-muted hover:text-primary border border-border rounded-full transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 bg-primary text-background rounded-full text-sm font-sans font-medium hover:bg-primary/90 transition-all disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editingId ? 'Update' : 'Upload'}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-12 h-12 rounded-full bg-border/30 mx-auto mb-4 flex items-center justify-center">
            <span className="text-muted/40 text-lg">✦</span>
          </div>
          <p className="text-muted text-sm font-sans mb-3">No items yet.</p>
          <button onClick={openAdd} className="text-sm text-primary font-sans link-hover">
            Add your first work →
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((item) => (
            <div key={item.id} className="border border-border rounded-xl overflow-hidden">
              <div className="relative aspect-square bg-border/20 overflow-hidden">
                {item.file ? (
                  isVideo(item) ? (
                    item.thumbnail ? (
                      <img src={item.thumbnail} alt={item.title} className="w-full h-full object-cover" />
                    ) : (
                      <video src={item.file} className="w-full h-full object-cover" muted />
                    )
                  ) : (
                    <img src={item.file} alt={item.title} className="w-full h-full object-cover" />
                  )
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted/20 text-4xl font-display font-bold">
                    {item.title?.[0]}
                  </div>
                )}

                <span className="absolute top-2 left-2 text-[9px] px-2 py-0.5 rounded-full bg-white/80 text-primary font-sans backdrop-blur-sm">
                  {CATEGORIES.find((c) => c.id === item.category)?.label || item.category}
                </span>

                {isVideo(item) && (
                  <span className="absolute top-2 right-2 text-[9px] px-1.5 py-0.5 rounded-full bg-black/50 text-white font-sans backdrop-blur-sm">
                    ▶
                  </span>
                )}
              </div>

              <div className="p-2.5">
                <p className="text-xs font-sans font-medium text-primary truncate">{item.title}</p>
                <p className="text-[10px] text-muted font-sans truncate mb-2">{item.subtitle} · {item.year}</p>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => openEdit(item)}
                    className="flex-1 px-2 py-1.5 text-[10px] font-sans font-medium text-primary border border-border rounded-lg hover:bg-border/20 transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDuplicate(item)}
                    className="flex-1 px-2 py-1.5 text-[10px] font-sans font-medium text-primary border border-border rounded-lg hover:bg-border/20 transition-colors"
                  >
                    Duplicate
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="px-2 py-1.5 text-[10px] font-sans font-medium text-red-500 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                  >
                    ✕
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function FilterBtn({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`text-[11px] px-3 py-1.5 rounded-full font-sans transition-all border ${
        active
          ? 'bg-primary text-background border-primary'
          : 'border-border text-muted hover:border-primary/30 hover:text-primary'
      }`}
    >
      {children}
    </button>
  )
}
