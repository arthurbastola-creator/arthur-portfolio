import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const SECTIONS = [
  { id: 'meta', label: 'SEO & Meta' },
  { id: 'identity', label: 'Identity' },
  { id: 'assets', label: 'Favicon & OG Image' },
  { id: 'account', label: 'Account' },
]

export default function SiteSettings({ token }) {
  const [settings, setSettings] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState('')
  const [section, setSection] = useState('meta')
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [unForm, setUnForm] = useState({ newUsername: '', password: '' })
  const [pwMsg, setPwMsg] = useState({ text: '', ok: false })
  const [unMsg, setUnMsg] = useState({ text: '', ok: false })
  const faviconRef = useRef(null)
  const ogRef = useRef(null)
  const [faviconPreview, setFaviconPreview] = useState(null)
  const [ogPreview, setOgPreview] = useState(null)
  const [faviconFile, setFaviconFile] = useState(null)
  const [ogFile, setOgFile] = useState(null)

  const headers = { Authorization: `Bearer ${token}` }

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings', { headers })
      const data = await res.json()
      setSettings(data)
    } catch {} finally {
      setLoading(false)
    }
  }

  const set = (key, val) => setSettings((p) => ({ ...p, [key]: val }))

  const handleSave = async () => {
    setSaving(true)
    try {
      const formData = new FormData()
      Object.entries(settings).forEach(([k, v]) => {
        if (v !== null && v !== undefined) formData.append(k, v)
      })
      if (faviconFile) formData.append('favicon', faviconFile)
      if (ogFile) formData.append('og_image_file', ogFile)

      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      })
      const data = await res.json()
      setSettings(data)
      setFaviconFile(null)
      setOgFile(null)
      setSaved('Settings saved')
      setTimeout(() => setSaved(''), 2000)
    } catch {
      setSaved('Failed to save')
      setTimeout(() => setSaved(''), 2000)
    } finally {
      setSaving(false)
    }
  }

  const handleFavicon = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setFaviconFile(file)
    setFaviconPreview(URL.createObjectURL(file))
  }

  const handleOg = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setOgFile(file)
    setOgPreview(URL.createObjectURL(file))
  }

  const changePassword = async () => {
    setPwMsg({ text: '', ok: false })
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwMsg({ text: 'Passwords do not match', ok: false })
      return
    }
    if (pwForm.newPassword.length < 6) {
      setPwMsg({ text: 'Minimum 6 characters', ok: false })
      return
    }
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setPwMsg({ text: 'Password updated', ok: true })
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      setPwMsg({ text: err.message, ok: false })
    }
  }

  const changeUsername = async () => {
    setUnMsg({ text: '', ok: false })
    if (unForm.newUsername.length < 3) {
      setUnMsg({ text: 'Minimum 3 characters', ok: false })
      return
    }
    try {
      const res = await fetch('/api/auth/change-username', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ newUsername: unForm.newUsername, password: unForm.password }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
      setUnMsg({ text: 'Username updated', ok: true })
      setUnForm({ newUsername: '', password: '' })
    } catch (err) {
      setUnMsg({ text: err.message, ok: false })
    }
  }

  if (loading || !settings) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-5 h-5 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            onClick={() => setSection(s.id)}
            className={`px-4 py-2 rounded-lg text-xs font-sans font-medium whitespace-nowrap transition-all ${
              section === s.id
                ? 'bg-primary text-background'
                : 'bg-primary/5 text-muted hover:text-primary'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {section === 'meta' && (
          <motion.div key="meta" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} className="space-y-5">
            <SettingsGroup title="Basic SEO">
              <Field label="Site Title" value={settings.site_title} onChange={(v) => set('site_title', v)} placeholder="Prabachan" />
              <Field label="Tagline" value={settings.site_tagline} onChange={(v) => set('site_tagline', v)} placeholder="Creative Designer & Developer" />
              <Field label="Meta Description" value={settings.meta_description} onChange={(v) => set('meta_description', v)} multiline placeholder="Brief description for search engines..." />
              <Field label="Meta Keywords" value={settings.meta_keywords} onChange={(v) => set('meta_keywords', v)} placeholder="designer, developer, portfolio..." hint="Comma-separated" />
              <Field label="Meta Author" value={settings.meta_author} onChange={(v) => set('meta_author', v)} placeholder="Prabachan" />
            </SettingsGroup>

            <SettingsGroup title="Open Graph (Social Sharing)">
              <Field label="OG Title" value={settings.og_title} onChange={(v) => set('og_title', v)} placeholder="Title shown when shared on social media" />
              <Field label="OG Description" value={settings.og_description} onChange={(v) => set('og_description', v)} multiline placeholder="Description shown on social media" />
            </SettingsGroup>

            <SettingsGroup title="Theme">
              <div className="flex items-center gap-3">
                <label className="text-xs text-muted font-sans w-28 shrink-0">Theme Color</label>
                <div className="flex items-center gap-2 flex-1">
                  <input
                    type="color"
                    value={settings.theme_color || '#0a0a0a'}
                    onChange={(e) => set('theme_color', e.target.value)}
                    className="w-8 h-8 rounded border border-border cursor-pointer bg-transparent"
                  />
                  <input
                    type="text"
                    value={settings.theme_color || ''}
                    onChange={(e) => set('theme_color', e.target.value)}
                    className="flex-1 bg-transparent border border-border rounded-lg px-3 py-2 text-sm text-primary font-sans outline-none focus:border-primary transition-colors"
                    placeholder="#0a0a0a"
                  />
                </div>
              </div>
            </SettingsGroup>
          </motion.div>
        )}

        {section === 'identity' && (
          <motion.div key="identity" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} className="space-y-5">
            <SettingsGroup title="Personal Info">
              <Field label="Name" value={settings.name} onChange={(v) => set('name', v)} placeholder="Prabachan" />
              <Field label="Alias" value={settings.alias} onChange={(v) => set('alias', v)} placeholder="Arthur" hint="Your alternate/brand name" />
              <Field label="Role" value={settings.role} onChange={(v) => set('role', v)} placeholder="Designer & Developer" />
              <Field label="Location" value={settings.location} onChange={(v) => set('location', v)} placeholder="Nepal" />
            </SettingsGroup>

            <SettingsGroup title="Contact">
              <Field label="Email" value={settings.email} onChange={(v) => set('email', v)} placeholder="mail@prabachan.com" />
              <Field label="Domain" value={settings.domain} onChange={(v) => set('domain', v)} placeholder="prabachan.com" />
            </SettingsGroup>
          </motion.div>
        )}

        {section === 'assets' && (
          <motion.div key="assets" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} className="space-y-5">
            <SettingsGroup title="Favicon">
              <p className="text-xs text-muted/50 font-sans mb-3">The small icon shown in browser tabs. Use a square image (32x32 or 64x64), .ico, .png, or .svg.</p>
              <div className="flex items-center gap-4">
                <div
                  onClick={() => faviconRef.current?.click()}
                  className="w-16 h-16 rounded-xl border-2 border-dashed border-border hover:border-primary/30 flex items-center justify-center cursor-pointer transition-colors overflow-hidden"
                >
                  {(faviconPreview || settings.favicon) ? (
                    <img src={faviconPreview || settings.favicon} alt="favicon" className="w-full h-full object-contain" />
                  ) : (
                    <span className="text-muted/30 text-lg">+</span>
                  )}
                </div>
                <div>
                  <button onClick={() => faviconRef.current?.click()} className="text-xs text-primary font-sans font-medium hover:underline">
                    {settings.favicon ? 'Replace favicon' : 'Upload favicon'}
                  </button>
                  {settings.favicon && (
                    <p className="text-[10px] text-muted/40 font-sans mt-1">{settings.favicon}</p>
                  )}
                </div>
              </div>
              <input ref={faviconRef} type="file" accept=".ico,.png,.svg,.webp" onChange={handleFavicon} className="hidden" />
            </SettingsGroup>

            <SettingsGroup title="OG Image (Social Share Image)">
              <p className="text-xs text-muted/50 font-sans mb-3">Image shown when your site is shared on social media. Recommended: 1200x630px.</p>
              <div
                onClick={() => ogRef.current?.click()}
                className="w-full h-40 rounded-xl border-2 border-dashed border-border hover:border-primary/30 flex items-center justify-center cursor-pointer transition-colors overflow-hidden"
              >
                {(ogPreview || settings.og_image) ? (
                  <img src={ogPreview || settings.og_image} alt="og" className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center">
                    <span className="text-muted/30 text-2xl block mb-1">+</span>
                    <span className="text-xs text-muted/30 font-sans">1200 x 630 recommended</span>
                  </div>
                )}
              </div>
              <input ref={ogRef} type="file" accept=".jpg,.jpeg,.png,.webp" onChange={handleOg} className="hidden" />
            </SettingsGroup>
          </motion.div>
        )}

        {section === 'account' && (
          <motion.div key="account" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} className="space-y-5">
            <SettingsGroup title="Change Username">
              <Field label="New Username" value={unForm.newUsername} onChange={(v) => setUnForm((p) => ({ ...p, newUsername: v }))} placeholder="New username" />
              <Field label="Current Password" value={unForm.password} onChange={(v) => setUnForm((p) => ({ ...p, password: v }))} placeholder="Verify with your password" type="password" />
              {unMsg.text && (
                <p className={`text-xs font-sans ${unMsg.ok ? 'text-green-500' : 'text-red-500'}`}>{unMsg.text}</p>
              )}
              <button
                onClick={changeUsername}
                disabled={!unForm.newUsername || !unForm.password}
                className="text-xs px-5 py-2.5 bg-primary text-background rounded-lg font-sans font-medium hover:bg-primary/90 transition-colors disabled:opacity-30"
              >
                Update Username
              </button>
            </SettingsGroup>

            <SettingsGroup title="Change Password">
              <Field label="Current Password" value={pwForm.currentPassword} onChange={(v) => setPwForm((p) => ({ ...p, currentPassword: v }))} placeholder="Current password" type="password" />
              <Field label="New Password" value={pwForm.newPassword} onChange={(v) => setPwForm((p) => ({ ...p, newPassword: v }))} placeholder="New password (min 6 chars)" type="password" />
              <Field label="Confirm Password" value={pwForm.confirmPassword} onChange={(v) => setPwForm((p) => ({ ...p, confirmPassword: v }))} placeholder="Confirm new password" type="password" />
              {pwMsg.text && (
                <p className={`text-xs font-sans ${pwMsg.ok ? 'text-green-500' : 'text-red-500'}`}>{pwMsg.text}</p>
              )}
              <button
                onClick={changePassword}
                disabled={!pwForm.currentPassword || !pwForm.newPassword}
                className="text-xs px-5 py-2.5 bg-primary text-background rounded-lg font-sans font-medium hover:bg-primary/90 transition-colors disabled:opacity-30"
              >
                Update Password
              </button>
            </SettingsGroup>

            <SettingsGroup title="Danger Zone">
              <p className="text-xs text-muted/50 font-sans">Default login: <span className="text-primary">prabachan / admin123</span>. Change it above if you haven&apos;t already.</p>
            </SettingsGroup>
          </motion.div>
        )}
      </AnimatePresence>

      {section !== 'account' && (
        <div className="flex items-center gap-3 pt-4 border-t border-border/30">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2.5 bg-primary text-background rounded-lg text-sm font-sans font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
          <AnimatePresence>
            {saved && (
              <motion.span
                initial={{ opacity: 0, x: -5 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="text-xs text-green-500 font-sans"
              >
                {saved}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}

function SettingsGroup({ title, children }) {
  return (
    <div className="border border-border/50 rounded-xl p-5">
      <h3 className="text-sm font-sans font-semibold text-primary mb-4">{title}</h3>
      <div className="space-y-4">
        {children}
      </div>
    </div>
  )
}

function Field({ label, value, onChange, placeholder, multiline, hint, type = 'text' }) {
  const cls = "w-full bg-transparent border border-border rounded-lg px-3 py-2 text-sm text-primary font-sans outline-none focus:border-primary transition-colors placeholder:text-muted/20"
  return (
    <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-3">
      <label className="text-xs text-muted font-sans w-28 shrink-0 pt-2.5">{label}</label>
      <div className="flex-1">
        {multiline ? (
          <textarea value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={3} className={`${cls} resize-none`} />
        ) : (
          <input type={type} value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={cls} />
        )}
        {hint && <p className="text-[10px] text-muted/30 font-sans mt-1">{hint}</p>}
      </div>
    </div>
  )
}
