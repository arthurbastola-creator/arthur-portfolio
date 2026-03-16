import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const EMPTY_TIER = { name: '', range: '', includes: [] }

export default function ServicesManager({ token }) {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState('')

  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }

  useEffect(() => { fetchServices() }, [])

  const fetchServices = async () => {
    try {
      const res = await fetch('/api/services?all=1', { headers: { Authorization: `Bearer ${token}` } })
      setServices(await res.json())
    } catch {} finally {
      setLoading(false)
    }
  }

  const flash = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2000)
  }

  const openEditor = (svc) => {
    setEditing({
      ...svc,
      weeks_min: svc.weeks?.[0] ?? 1,
      weeks_max: svc.weeks?.[1] ?? 2,
      tiers: svc.tiers?.length ? svc.tiers.map((t) => ({ ...t, includes_text: t.includes.join('\n') })) : [
        { ...EMPTY_TIER, name: 'Starter', includes_text: '' },
        { ...EMPTY_TIER, name: 'Growth', includes_text: '' },
        { ...EMPTY_TIER, name: 'Complete', includes_text: '' },
      ],
      factors_text: svc.factors?.join('\n') || '',
      isNew: false,
    })
  }

  const openNew = () => {
    setEditing({
      id: '',
      label: '',
      brief: '',
      min: 100,
      max: 1000,
      weeks_min: 1,
      weeks_max: 2,
      active: true,
      tiers: [
        { name: 'Starter', range: '', includes_text: '' },
        { name: 'Growth', range: '', includes_text: '' },
        { name: 'Complete', range: '', includes_text: '' },
      ],
      factors_text: '',
      isNew: true,
    })
  }

  const handleSave = async () => {
    if (!editing) return
    if (!editing.label?.trim()) { flash('Service name is required'); return }
    if (editing.isNew && !editing.id?.trim()) { flash('Service ID is required'); return }

    setSaving(true)
    const body = {
      id: editing.id,
      label: editing.label.trim(),
      brief: editing.brief?.trim() || '',
      min: Number(editing.min) || 0,
      max: Number(editing.max) || 0,
      weeks: [Number(editing.weeks_min) || 1, Number(editing.weeks_max) || 2],
      tiers: editing.tiers.map((t) => ({
        name: t.name.trim(),
        range: t.range.trim(),
        includes: t.includes_text.split('\n').map((l) => l.trim()).filter(Boolean),
      })).filter((t) => t.name),
      factors: editing.factors_text.split('\n').map((l) => l.trim()).filter(Boolean),
      active: editing.active,
    }

    try {
      const url = editing.isNew ? '/api/services' : `/api/services/${editing.id}`
      const method = editing.isNew ? 'POST' : 'PUT'
      const res = await fetch(url, { method, headers, body: JSON.stringify(body) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to save')
      await fetchServices()
      setEditing(null)
      flash('Service saved')
    } catch (err) {
      flash(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this service?')) return
    await fetch(`/api/services/${id}`, { method: 'DELETE', headers })
    await fetchServices()
    flash('Service deleted')
  }

  const toggleActive = async (svc) => {
    await fetch(`/api/services/${svc.id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ ...svc, active: !svc.active }),
    })
    await fetchServices()
  }

  const setTierField = (tierIdx, field, value) => {
    setEditing((prev) => {
      const tiers = [...prev.tiers]
      tiers[tierIdx] = { ...tiers[tierIdx], [field]: value }
      return { ...prev, tiers }
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-5 h-5 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    )
  }

  if (editing) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-sans font-semibold text-primary">
            {editing.isNew ? 'Add Service' : `Edit: ${editing.label}`}
          </h3>
          <button onClick={() => setEditing(null)} className="text-xs text-muted hover:text-primary font-sans transition-colors">
            Cancel
          </button>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {editing.isNew && (
              <div>
                <label className="text-[10px] tracking-[0.15em] uppercase text-muted/50 font-sans block mb-1">Service ID</label>
                <input
                  value={editing.id}
                  onChange={(e) => setEditing({ ...editing, id: e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '') })}
                  className="w-full bg-transparent border border-border rounded-lg px-3 py-2 text-sm text-primary font-sans outline-none focus:border-primary transition-colors"
                  placeholder="e.g. seo, consulting"
                />
              </div>
            )}
            <div>
              <label className="text-[10px] tracking-[0.15em] uppercase text-muted/50 font-sans block mb-1">Service Name</label>
              <input
                value={editing.label}
                onChange={(e) => setEditing({ ...editing, label: e.target.value })}
                className="w-full bg-transparent border border-border rounded-lg px-3 py-2 text-sm text-primary font-sans outline-none focus:border-primary transition-colors"
                placeholder="e.g. Logo & Identity"
              />
            </div>
            <div>
              <label className="text-[10px] tracking-[0.15em] uppercase text-muted/50 font-sans block mb-1">Brief Description</label>
              <input
                value={editing.brief}
                onChange={(e) => setEditing({ ...editing, brief: e.target.value })}
                className="w-full bg-transparent border border-border rounded-lg px-3 py-2 text-sm text-primary font-sans outline-none focus:border-primary transition-colors"
                placeholder="Short subtitle"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="text-[10px] tracking-[0.15em] uppercase text-muted/50 font-sans block mb-1">Min Price ($)</label>
              <input
                type="number"
                value={editing.min}
                onChange={(e) => setEditing({ ...editing, min: e.target.value })}
                className="w-full bg-transparent border border-border rounded-lg px-3 py-2 text-sm text-primary font-sans outline-none focus:border-primary transition-colors"
              />
            </div>
            <div>
              <label className="text-[10px] tracking-[0.15em] uppercase text-muted/50 font-sans block mb-1">Max Price ($)</label>
              <input
                type="number"
                value={editing.max}
                onChange={(e) => setEditing({ ...editing, max: e.target.value })}
                className="w-full bg-transparent border border-border rounded-lg px-3 py-2 text-sm text-primary font-sans outline-none focus:border-primary transition-colors"
              />
            </div>
            <div>
              <label className="text-[10px] tracking-[0.15em] uppercase text-muted/50 font-sans block mb-1">Min Weeks</label>
              <input
                type="number"
                value={editing.weeks_min}
                onChange={(e) => setEditing({ ...editing, weeks_min: e.target.value })}
                className="w-full bg-transparent border border-border rounded-lg px-3 py-2 text-sm text-primary font-sans outline-none focus:border-primary transition-colors"
              />
            </div>
            <div>
              <label className="text-[10px] tracking-[0.15em] uppercase text-muted/50 font-sans block mb-1">Max Weeks</label>
              <input
                type="number"
                value={editing.weeks_max}
                onChange={(e) => setEditing({ ...editing, weeks_max: e.target.value })}
                className="w-full bg-transparent border border-border rounded-lg px-3 py-2 text-sm text-primary font-sans outline-none focus:border-primary transition-colors"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <label className="text-[10px] tracking-[0.15em] uppercase text-muted/50 font-sans">Active</label>
            <button
              onClick={() => setEditing({ ...editing, active: !editing.active })}
              className={`relative w-10 h-5 rounded-full transition-colors ${editing.active ? 'bg-green-500' : 'bg-border'}`}
            >
              <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${editing.active ? 'left-5' : 'left-0.5'}`} />
            </button>
          </div>

          <div className="border-t border-border/30 pt-4">
            <p className="text-[10px] tracking-[0.15em] uppercase text-muted/50 font-sans mb-3">Pricing Tiers</p>
            <div className="space-y-4">
              {editing.tiers.map((tier, i) => (
                <div key={i} className="rounded-xl border border-border/40 p-4 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] text-muted/40 font-sans block mb-1">Tier Name</label>
                      <input
                        value={tier.name}
                        onChange={(e) => setTierField(i, 'name', e.target.value)}
                        className="w-full bg-transparent border border-border rounded-lg px-3 py-2 text-sm text-primary font-sans outline-none focus:border-primary transition-colors"
                        placeholder="e.g. Starter"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-muted/40 font-sans block mb-1">Price Range</label>
                      <input
                        value={tier.range}
                        onChange={(e) => setTierField(i, 'range', e.target.value)}
                        className="w-full bg-transparent border border-border rounded-lg px-3 py-2 text-sm text-primary font-sans outline-none focus:border-primary transition-colors"
                        placeholder="e.g. $200-$500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] text-muted/40 font-sans block mb-1">What's Included (one per line)</label>
                    <textarea
                      value={tier.includes_text}
                      onChange={(e) => setTierField(i, 'includes_text', e.target.value)}
                      rows={5}
                      className="w-full bg-transparent border border-border rounded-lg px-3 py-2 text-sm text-primary font-sans outline-none focus:border-primary transition-colors resize-y"
                      placeholder={"3 logo concepts\n2 revision rounds\nFinal files in PNG, SVG"}
                    />
                  </div>
                  {editing.tiers.length > 1 && (
                    <button
                      onClick={() => setEditing((prev) => ({ ...prev, tiers: prev.tiers.filter((_, idx) => idx !== i) }))}
                      className="text-[10px] text-red-400 hover:text-red-600 font-sans transition-colors"
                    >
                      Remove tier
                    </button>
                  )}
                </div>
              ))}
            </div>
            <button
              onClick={() => setEditing((prev) => ({ ...prev, tiers: [...prev.tiers, { name: '', range: '', includes_text: '' }] }))}
              className="mt-3 text-xs text-primary/60 hover:text-primary font-sans transition-colors"
            >
              + Add tier
            </button>
          </div>

          <div>
            <label className="text-[10px] tracking-[0.15em] uppercase text-muted/50 font-sans block mb-1">Price Factors (one per line)</label>
            <textarea
              value={editing.factors_text}
              onChange={(e) => setEditing({ ...editing, factors_text: e.target.value })}
              rows={3}
              className="w-full bg-transparent border border-border rounded-lg px-3 py-2 text-sm text-primary font-sans outline-none focus:border-primary transition-colors resize-y"
              placeholder={"Number of concepts\nRevision rounds\nGuidelines depth"}
            />
          </div>
        </div>

        <div className="flex items-center gap-3 pt-4 border-t border-border/30">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2.5 bg-primary text-background rounded-lg text-sm font-sans font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Service'}
          </button>
          <button onClick={() => setEditing(null)} className="px-6 py-2.5 text-sm font-sans text-muted hover:text-primary transition-colors">
            Cancel
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted/60 font-sans">
          {services.length} service{services.length !== 1 ? 's' : ''} configured
        </p>
        <button
          onClick={openNew}
          className="text-xs px-4 py-2 bg-primary text-background rounded-lg font-sans font-medium hover:bg-primary/90 transition-colors"
        >
          + Add Service
        </button>
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-xs text-green-500 font-sans"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-2">
        {services.map((svc) => (
          <div
            key={svc.id}
            className={`border rounded-xl p-4 transition-colors ${svc.active !== false ? 'border-border' : 'border-border/30 opacity-50'}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="font-sans font-medium text-primary text-sm">{svc.label}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/5 text-primary/50 font-sans">{svc.id}</span>
                  {svc.active === false && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-100 text-red-600 font-sans">hidden</span>
                  )}
                </div>
                <p className="text-xs text-muted/50 font-sans">{svc.brief}</p>
                <div className="flex flex-wrap gap-3 mt-2 text-[10px] text-muted/40 font-sans">
                  <span>${svc.min} - ${svc.max}</span>
                  <span>{svc.weeks?.[0]}-{svc.weeks?.[1]} weeks</span>
                  <span>{svc.tiers?.length || 0} tiers</span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => toggleActive(svc)}
                  className={`relative w-9 h-5 rounded-full transition-colors ${svc.active !== false ? 'bg-green-500' : 'bg-border'}`}
                  title={svc.active !== false ? 'Active' : 'Hidden'}
                >
                  <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${svc.active !== false ? 'left-4' : 'left-0.5'}`} />
                </button>
                <button
                  onClick={() => openEditor(svc)}
                  className="text-[10px] px-3 py-1.5 rounded-lg font-sans text-primary bg-primary/5 hover:bg-primary/10 transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(svc.id)}
                  className="text-[10px] px-3 py-1.5 rounded-lg font-sans text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>

            {svc.tiers?.length > 0 && (
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
                {svc.tiers.map((tier) => (
                  <div key={tier.name} className="rounded-lg bg-primary/[0.02] border border-border/20 p-2.5">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-sans font-semibold text-primary">{tier.name}</span>
                      <span className="text-[10px] text-muted/40 font-sans">{tier.range}</span>
                    </div>
                    <div className="space-y-0.5">
                      {tier.includes?.slice(0, 3).map((item, idx) => (
                        <p key={idx} className="text-[10px] text-muted/40 font-sans truncate">+ {item}</p>
                      ))}
                      {tier.includes?.length > 3 && (
                        <p className="text-[10px] text-muted/30 font-sans">+{tier.includes.length - 3} more</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
