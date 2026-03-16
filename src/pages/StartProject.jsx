import { useState, useEffect, useRef, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link, useSearchParams } from 'react-router-dom'

const FALLBACK_SERVICES = [
  { id: 'logo', label: 'Logo & Identity', brief: 'Marks, wordmarks, visual systems', min: 200, max: 2000, weeks: [1, 2], tiers: [], factors: [] },
  { id: 'branding', label: 'Branding', brief: 'Strategy, guidelines, brand world', min: 500, max: 5000, weeks: [2, 4], tiers: [], factors: [] },
  { id: 'webdesign', label: 'Web Design', brief: 'UI/UX, landing pages, apps', min: 300, max: 3000, weeks: [1, 3], tiers: [], factors: [] },
  { id: 'webdev', label: 'Web Development', brief: 'Code, CMS, full-stack builds', min: 800, max: 8000, weeks: [2, 6], tiers: [], factors: [] },
  { id: 'other', label: 'Something Else', brief: 'You tell me', min: 100, max: 3000, weeks: [1, 3], tiers: [], factors: [] },
]

const COUNTRY_CODES = [
  { code: '+977', country: 'Nepal', flag: '🇳🇵' },
  { code: '+93', country: 'Afghanistan', flag: '🇦🇫' },
  { code: '+355', country: 'Albania', flag: '🇦🇱' },
  { code: '+213', country: 'Algeria', flag: '🇩🇿' },
  { code: '+376', country: 'Andorra', flag: '🇦🇩' },
  { code: '+244', country: 'Angola', flag: '🇦🇴' },
  { code: '+54', country: 'Argentina', flag: '🇦🇷' },
  { code: '+374', country: 'Armenia', flag: '🇦🇲' },
  { code: '+61', country: 'Australia', flag: '🇦🇺' },
  { code: '+43', country: 'Austria', flag: '🇦🇹' },
  { code: '+994', country: 'Azerbaijan', flag: '🇦🇿' },
  { code: '+973', country: 'Bahrain', flag: '🇧🇭' },
  { code: '+880', country: 'Bangladesh', flag: '🇧🇩' },
  { code: '+375', country: 'Belarus', flag: '🇧🇾' },
  { code: '+32', country: 'Belgium', flag: '🇧🇪' },
  { code: '+501', country: 'Belize', flag: '🇧🇿' },
  { code: '+229', country: 'Benin', flag: '🇧🇯' },
  { code: '+975', country: 'Bhutan', flag: '🇧🇹' },
  { code: '+591', country: 'Bolivia', flag: '🇧🇴' },
  { code: '+387', country: 'Bosnia', flag: '🇧🇦' },
  { code: '+267', country: 'Botswana', flag: '🇧🇼' },
  { code: '+55', country: 'Brazil', flag: '🇧🇷' },
  { code: '+673', country: 'Brunei', flag: '🇧🇳' },
  { code: '+359', country: 'Bulgaria', flag: '🇧🇬' },
  { code: '+226', country: 'Burkina Faso', flag: '🇧🇫' },
  { code: '+257', country: 'Burundi', flag: '🇧🇮' },
  { code: '+855', country: 'Cambodia', flag: '🇰🇭' },
  { code: '+237', country: 'Cameroon', flag: '🇨🇲' },
  { code: '+1', country: 'Canada', flag: '🇨🇦' },
  { code: '+238', country: 'Cape Verde', flag: '🇨🇻' },
  { code: '+236', country: 'Central African Rep.', flag: '🇨🇫' },
  { code: '+235', country: 'Chad', flag: '🇹🇩' },
  { code: '+56', country: 'Chile', flag: '🇨🇱' },
  { code: '+86', country: 'China', flag: '🇨🇳' },
  { code: '+57', country: 'Colombia', flag: '🇨🇴' },
  { code: '+269', country: 'Comoros', flag: '🇰🇲' },
  { code: '+243', country: 'Congo (DRC)', flag: '🇨🇩' },
  { code: '+242', country: 'Congo', flag: '🇨🇬' },
  { code: '+506', country: 'Costa Rica', flag: '🇨🇷' },
  { code: '+385', country: 'Croatia', flag: '🇭🇷' },
  { code: '+53', country: 'Cuba', flag: '🇨🇺' },
  { code: '+357', country: 'Cyprus', flag: '🇨🇾' },
  { code: '+420', country: 'Czech Republic', flag: '🇨🇿' },
  { code: '+45', country: 'Denmark', flag: '🇩🇰' },
  { code: '+253', country: 'Djibouti', flag: '🇩🇯' },
  { code: '+593', country: 'Ecuador', flag: '🇪🇨' },
  { code: '+20', country: 'Egypt', flag: '🇪🇬' },
  { code: '+503', country: 'El Salvador', flag: '🇸🇻' },
  { code: '+240', country: 'Equatorial Guinea', flag: '🇬🇶' },
  { code: '+291', country: 'Eritrea', flag: '🇪🇷' },
  { code: '+372', country: 'Estonia', flag: '🇪🇪' },
  { code: '+268', country: 'Eswatini', flag: '🇸🇿' },
  { code: '+251', country: 'Ethiopia', flag: '🇪🇹' },
  { code: '+679', country: 'Fiji', flag: '🇫🇯' },
  { code: '+358', country: 'Finland', flag: '🇫🇮' },
  { code: '+33', country: 'France', flag: '🇫🇷' },
  { code: '+241', country: 'Gabon', flag: '🇬🇦' },
  { code: '+220', country: 'Gambia', flag: '🇬🇲' },
  { code: '+995', country: 'Georgia', flag: '🇬🇪' },
  { code: '+49', country: 'Germany', flag: '🇩🇪' },
  { code: '+233', country: 'Ghana', flag: '🇬🇭' },
  { code: '+30', country: 'Greece', flag: '🇬🇷' },
  { code: '+502', country: 'Guatemala', flag: '🇬🇹' },
  { code: '+224', country: 'Guinea', flag: '🇬🇳' },
  { code: '+592', country: 'Guyana', flag: '🇬🇾' },
  { code: '+509', country: 'Haiti', flag: '🇭🇹' },
  { code: '+504', country: 'Honduras', flag: '🇭🇳' },
  { code: '+852', country: 'Hong Kong', flag: '🇭🇰' },
  { code: '+36', country: 'Hungary', flag: '🇭🇺' },
  { code: '+354', country: 'Iceland', flag: '🇮🇸' },
  { code: '+91', country: 'India', flag: '🇮🇳' },
  { code: '+62', country: 'Indonesia', flag: '🇮🇩' },
  { code: '+98', country: 'Iran', flag: '🇮🇷' },
  { code: '+964', country: 'Iraq', flag: '🇮🇶' },
  { code: '+353', country: 'Ireland', flag: '🇮🇪' },
  { code: '+972', country: 'Israel', flag: '🇮🇱' },
  { code: '+39', country: 'Italy', flag: '🇮🇹' },
  { code: '+225', country: 'Ivory Coast', flag: '🇨🇮' },
  { code: '+1876', country: 'Jamaica', flag: '🇯🇲' },
  { code: '+81', country: 'Japan', flag: '🇯🇵' },
  { code: '+962', country: 'Jordan', flag: '🇯🇴' },
  { code: '+7', country: 'Kazakhstan', flag: '🇰🇿' },
  { code: '+254', country: 'Kenya', flag: '🇰🇪' },
  { code: '+965', country: 'Kuwait', flag: '🇰🇼' },
  { code: '+996', country: 'Kyrgyzstan', flag: '🇰🇬' },
  { code: '+856', country: 'Laos', flag: '🇱🇦' },
  { code: '+371', country: 'Latvia', flag: '🇱🇻' },
  { code: '+961', country: 'Lebanon', flag: '🇱🇧' },
  { code: '+266', country: 'Lesotho', flag: '🇱🇸' },
  { code: '+231', country: 'Liberia', flag: '🇱🇷' },
  { code: '+218', country: 'Libya', flag: '🇱🇾' },
  { code: '+423', country: 'Liechtenstein', flag: '🇱🇮' },
  { code: '+370', country: 'Lithuania', flag: '🇱🇹' },
  { code: '+352', country: 'Luxembourg', flag: '🇱🇺' },
  { code: '+853', country: 'Macau', flag: '🇲🇴' },
  { code: '+261', country: 'Madagascar', flag: '🇲🇬' },
  { code: '+265', country: 'Malawi', flag: '🇲🇼' },
  { code: '+60', country: 'Malaysia', flag: '🇲🇾' },
  { code: '+960', country: 'Maldives', flag: '🇲🇻' },
  { code: '+223', country: 'Mali', flag: '🇲🇱' },
  { code: '+356', country: 'Malta', flag: '🇲🇹' },
  { code: '+222', country: 'Mauritania', flag: '🇲🇷' },
  { code: '+230', country: 'Mauritius', flag: '🇲🇺' },
  { code: '+52', country: 'Mexico', flag: '🇲🇽' },
  { code: '+373', country: 'Moldova', flag: '🇲🇩' },
  { code: '+377', country: 'Monaco', flag: '🇲🇨' },
  { code: '+976', country: 'Mongolia', flag: '🇲🇳' },
  { code: '+382', country: 'Montenegro', flag: '🇲🇪' },
  { code: '+212', country: 'Morocco', flag: '🇲🇦' },
  { code: '+258', country: 'Mozambique', flag: '🇲🇿' },
  { code: '+95', country: 'Myanmar', flag: '🇲🇲' },
  { code: '+264', country: 'Namibia', flag: '🇳🇦' },
  { code: '+31', country: 'Netherlands', flag: '🇳🇱' },
  { code: '+64', country: 'New Zealand', flag: '🇳🇿' },
  { code: '+505', country: 'Nicaragua', flag: '🇳🇮' },
  { code: '+227', country: 'Niger', flag: '🇳🇪' },
  { code: '+234', country: 'Nigeria', flag: '🇳🇬' },
  { code: '+389', country: 'North Macedonia', flag: '🇲🇰' },
  { code: '+47', country: 'Norway', flag: '🇳🇴' },
  { code: '+968', country: 'Oman', flag: '🇴🇲' },
  { code: '+92', country: 'Pakistan', flag: '🇵🇰' },
  { code: '+970', country: 'Palestine', flag: '🇵🇸' },
  { code: '+507', country: 'Panama', flag: '🇵🇦' },
  { code: '+675', country: 'Papua New Guinea', flag: '🇵🇬' },
  { code: '+595', country: 'Paraguay', flag: '🇵🇾' },
  { code: '+51', country: 'Peru', flag: '🇵🇪' },
  { code: '+63', country: 'Philippines', flag: '🇵🇭' },
  { code: '+48', country: 'Poland', flag: '🇵🇱' },
  { code: '+351', country: 'Portugal', flag: '🇵🇹' },
  { code: '+974', country: 'Qatar', flag: '🇶🇦' },
  { code: '+40', country: 'Romania', flag: '🇷🇴' },
  { code: '+7', country: 'Russia', flag: '🇷🇺' },
  { code: '+250', country: 'Rwanda', flag: '🇷🇼' },
  { code: '+966', country: 'Saudi Arabia', flag: '🇸🇦' },
  { code: '+221', country: 'Senegal', flag: '🇸🇳' },
  { code: '+381', country: 'Serbia', flag: '🇷🇸' },
  { code: '+232', country: 'Sierra Leone', flag: '🇸🇱' },
  { code: '+65', country: 'Singapore', flag: '🇸🇬' },
  { code: '+421', country: 'Slovakia', flag: '🇸🇰' },
  { code: '+386', country: 'Slovenia', flag: '🇸🇮' },
  { code: '+252', country: 'Somalia', flag: '🇸🇴' },
  { code: '+27', country: 'South Africa', flag: '🇿🇦' },
  { code: '+82', country: 'South Korea', flag: '🇰🇷' },
  { code: '+211', country: 'South Sudan', flag: '🇸🇸' },
  { code: '+34', country: 'Spain', flag: '🇪🇸' },
  { code: '+94', country: 'Sri Lanka', flag: '🇱🇰' },
  { code: '+249', country: 'Sudan', flag: '🇸🇩' },
  { code: '+597', country: 'Suriname', flag: '🇸🇷' },
  { code: '+46', country: 'Sweden', flag: '🇸🇪' },
  { code: '+41', country: 'Switzerland', flag: '🇨🇭' },
  { code: '+963', country: 'Syria', flag: '🇸🇾' },
  { code: '+886', country: 'Taiwan', flag: '🇹🇼' },
  { code: '+992', country: 'Tajikistan', flag: '🇹🇯' },
  { code: '+255', country: 'Tanzania', flag: '🇹🇿' },
  { code: '+66', country: 'Thailand', flag: '🇹🇭' },
  { code: '+228', country: 'Togo', flag: '🇹🇬' },
  { code: '+676', country: 'Tonga', flag: '🇹🇴' },
  { code: '+1868', country: 'Trinidad & Tobago', flag: '🇹🇹' },
  { code: '+216', country: 'Tunisia', flag: '🇹🇳' },
  { code: '+90', country: 'Turkey', flag: '🇹🇷' },
  { code: '+993', country: 'Turkmenistan', flag: '🇹🇲' },
  { code: '+256', country: 'Uganda', flag: '🇺🇬' },
  { code: '+380', country: 'Ukraine', flag: '🇺🇦' },
  { code: '+971', country: 'UAE', flag: '🇦🇪' },
  { code: '+44', country: 'United Kingdom', flag: '🇬🇧' },
  { code: '+1', country: 'United States', flag: '🇺🇸' },
  { code: '+598', country: 'Uruguay', flag: '🇺🇾' },
  { code: '+998', country: 'Uzbekistan', flag: '🇺🇿' },
  { code: '+58', country: 'Venezuela', flag: '🇻🇪' },
  { code: '+84', country: 'Vietnam', flag: '🇻🇳' },
  { code: '+967', country: 'Yemen', flag: '🇾🇪' },
  { code: '+260', country: 'Zambia', flag: '🇿🇲' },
  { code: '+263', country: 'Zimbabwe', flag: '🇿🇼' },
]

function fmt(n) {
  if (n >= 1000) {
    const k = n / 1000
    return k % 1 === 0 ? `$${k}K` : `$${k.toFixed(1)}K`
  }
  return `$${n}`
}

function nice(n) {
  if (n <= 0) return 50
  if (n <= 200) return Math.ceil(n / 50) * 50
  if (n <= 1000) return Math.ceil(n / 100) * 100
  if (n <= 5000) return Math.ceil(n / 500) * 500
  return Math.ceil(n / 1000) * 1000
}

function computeScope(selectedIds, serviceList) {
  const selected = selectedIds.map((id) => serviceList.find((s) => s.id === id)).filter(Boolean)
  if (!selected.length) return null

  const totalMin = selected.reduce((sum, s) => sum + s.min, 0)
  const totalMax = selected.reduce((sum, s) => sum + s.max, 0)
  const rMin = nice(totalMin)
  const rMax = nice(totalMax)
  const range = rMax - rMin
  const q1 = nice(rMin + range * 0.33)
  const q2 = nice(rMin + range * 0.66)

  const rawBrackets = [
    { value: 'economy', low: 0, high: rMin, tag: 'Starter' },
    { value: 'standard', low: rMin, high: q1, tag: 'Growth' },
    { value: 'recommended', low: q1, high: q2, tag: 'Best value' },
    { value: 'premium', low: q2, high: rMax, tag: 'Complete' },
    { value: 'full', low: rMax, high: null, tag: 'Full scope' },
  ]
  const seen = new Set()
  const budgets = rawBrackets
    .filter((b) => {
      const label = b.high === null ? `${fmt(b.low)}+` : b.low === 0 ? `Under ${fmt(b.high)}` : `${fmt(b.low)} - ${fmt(b.high)}`
      if (seen.has(label) || (b.high !== null && b.low >= b.high)) return false
      seen.add(label)
      return true
    })
    .map((b) => ({
      value: b.value,
      label: b.high === null ? `${fmt(b.low)}+` : b.low === 0 ? `Under ${fmt(b.high)}` : `${fmt(b.low)} - ${fmt(b.high)}`,
      tag: b.tag,
    }))
  budgets.push({ value: 'discuss', label: 'Open to discuss', tag: 'Flexible' })

  const maxWeekMin = Math.max(...selected.map((s) => s.weeks[0]))
  const maxWeekMax = Math.max(...selected.map((s) => s.weeks[1]))
  const buffer = selected.length > 3 ? 2 : selected.length > 1 ? 1 : 0
  const recMin = maxWeekMin + buffer
  const recMax = maxWeekMax + buffer

  const timelines = [
    { value: 'comfortable', label: `${recMax + 2}+ weeks`, desc: 'No rush', recommended: false },
    { value: 'standard', label: `${recMin}-${recMax} weeks`, desc: 'Recommended', recommended: true },
    { value: 'fast', label: `${Math.max(1, recMin - 1)}-${recMin} week${recMin === 1 ? '' : 's'}`, desc: 'Rush', recommended: false },
    { value: 'asap', label: 'ASAP', desc: 'Rush fee applies', recommended: false },
  ]

  const complexity = selected.length <= 1
    ? { level: 'Light', color: 'bg-green-500' }
    : selected.length <= 3
      ? { level: 'Moderate', color: 'bg-yellow-500' }
      : { level: 'Full-scale', color: 'bg-red-400' }

  return { budgets, timelines, complexity, range: { min: rMin, max: rMax }, services: selected }
}

const TIER_MAP = { economy: 0, standard: 1, recommended: 1, premium: 2, full: 2, discuss: -1 }

function getTierForBudget(service, budgetValue) {
  const idx = TIER_MAP[budgetValue]
  if (idx === undefined || idx < 0 || !service.tiers) return null
  return service.tiers[Math.min(idx, service.tiers.length - 1)]
}

const TOTAL_STEPS = 4

const slideVariants = {
  enter: (dir) => ({ x: dir > 0 ? 60 : -60, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir) => ({ x: dir > 0 ? -60 : 60, opacity: 0 }),
}

export default function StartProject() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [step, setStep] = useState(0)
  const [direction, setDirection] = useState(1)
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState(searchParams.get('sent') === '1')
  const [error, setError] = useState('')
  const [services, setServices] = useState(FALLBACK_SERVICES)

  useEffect(() => {
    fetch('/api/services')
      .then((r) => r.json())
      .then((data) => { if (Array.isArray(data) && data.length > 0) setServices(data) })
      .catch(() => {})
  }, [])

  const [form, setForm] = useState({
    client_type: '',
    project_types: [],
    timeline: '',
    name: '',
    email: '',
    country_code: '+977',
    phone: '',
    has_whatsapp: true,
    whatsapp: '',
    budget: '',
    message: '',
  })
  const [codeOpen, setCodeOpen] = useState(false)
  const [codeSearch, setCodeSearch] = useState('')
  const [detailOpen, setDetailOpen] = useState(null)
  const codeRef = useRef(null)
  const searchRef = useRef(null)

  const scope = useMemo(() => computeScope(form.project_types, services), [form.project_types, services])

  useEffect(() => {
    setForm((p) => ({ ...p, budget: '', timeline: '' }))
  }, [form.project_types.length])

  useEffect(() => {
    if (!codeOpen) return
    const close = (e) => { if (codeRef.current && !codeRef.current.contains(e.target)) { setCodeOpen(false); setCodeSearch('') } }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [codeOpen])

  const set = (key, val) => setForm((p) => ({ ...p, [key]: val }))

  const toggleService = (id) => {
    setForm((prev) => ({
      ...prev,
      project_types: prev.project_types.includes(id)
        ? prev.project_types.filter((s) => s !== id)
        : [...prev.project_types, id],
    }))
  }

  const goNext = () => { setDirection(1); setStep((s) => Math.min(TOTAL_STEPS - 1, s + 1)) }
  const goBack = () => { setDirection(-1); setStep((s) => Math.max(0, s - 1)) }

  const canNext = () => {
    if (step === 0) return form.client_type
    if (step === 1) return form.project_types.length > 0
    if (step === 2) return form.budget && form.timeline
    if (step === 3) {
      const hasContact = form.name.trim() && form.email.trim() && form.phone.trim()
      const hasWhatsapp = form.has_whatsapp || form.whatsapp.trim()
      const hasMessage = form.message.trim()
      return hasContact && hasWhatsapp && hasMessage
    }
    return true
  }

  const handleSubmit = async () => {
    if (!form.name.trim() || !form.email.trim() || !form.phone.trim()) {
      setError('Name, email, and phone are required')
      return
    }
    if (form.project_types.length === 0) {
      setError('Select at least one service')
      return
    }
    if (!form.budget) {
      setError('Please select a budget range')
      return
    }
    if (!form.timeline) {
      setError('Please select a timeline')
      return
    }
    if (!form.message.trim()) {
      setError('Please describe your project briefly')
      return
    }
    setSending(true)
    setError('')

    const phone_full = `${form.country_code} ${form.phone}`
    const whatsapp_number = form.has_whatsapp ? phone_full : form.whatsapp
    const budgetObj = scope?.budgets.find((b) => b.value === form.budget)
    const budgetLabel = budgetObj?.label || form.budget
    const budgetTag = budgetObj?.tag || ''
    const timelineObj = scope?.timelines.find((t) => t.value === form.timeline)
    const timelineLabel = timelineObj?.label || form.timeline
    const timelineDesc = timelineObj?.desc || ''

    const selectedServices = form.project_types.map((id) => {
      const svc = services.find((s) => s.id === id)
      if (!svc) return { id, label: id }
      const tier = getTierForBudget(svc, form.budget)
      return {
        id: svc.id,
        label: svc.label,
        tier_name: tier?.name || '',
        tier_range: tier?.range || '',
        tier_includes: tier?.includes || [],
      }
    })

    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_type: form.client_type,
          name: form.name.trim(),
          email: form.email.trim(),
          phone: phone_full,
          whatsapp: whatsapp_number,
          project_types: selectedServices.map((s) => s.label),
          budget: budgetLabel,
          budget_tier: budgetTag,
          timeline: timelineLabel,
          timeline_note: timelineDesc,
          complexity: scope?.complexity?.level || '',
          estimated_range: scope ? `${fmt(scope.range.min)} - ${fmt(scope.range.max)}` : '',
          service_breakdown: selectedServices,
          message: form.message.trim(),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Something went wrong')
      setSearchParams({ sent: '1' }, { replace: true })
      setDone(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }

  if (done) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center section-padding text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-md"
        >
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.2, type: 'spring', damping: 12 }}
            className="w-16 h-16 rounded-full border-2 border-primary flex items-center justify-center mx-auto mb-8"
          >
            <motion.svg
              width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
            >
              <motion.path d="M5 13l4 4L19 7" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.6, duration: 0.5 }} />
            </motion.svg>
          </motion.div>
          <h1 className="text-3xl md:text-4xl font-display font-extrabold text-primary mb-4">
            Received.
          </h1>
          <p className="text-muted text-base font-sans mb-2">
            I&apos;ll review your brief and reply within a few hours.
          </p>
          <p className="text-muted/40 text-sm font-sans mb-10">
            Check your inbox for a confirmation.
          </p>
          <Link
            to="/"
            className="inline-block text-sm text-primary font-sans font-medium tracking-wide border border-primary rounded-full px-8 py-3.5 hover:bg-primary hover:text-background transition-all duration-300"
          >
            Back to portfolio
          </Link>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <nav className="fixed top-0 left-0 w-full z-50 section-padding py-5 backdrop-blur-md bg-background/80 border-b border-border/50">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-primary font-display font-bold text-xl tracking-tight">
            Prabachan<span className="text-muted/40">.</span>
          </Link>
          <div className="flex items-center gap-5">
            <div className="flex items-center gap-1">
              {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
                <motion.div
                  key={i}
                  animate={{
                    width: i === step ? 24 : i < step ? 12 : 6,
                    backgroundColor: i <= step ? 'var(--color-primary)' : 'var(--color-border)',
                  }}
                  className="h-[3px] rounded-full"
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                />
              ))}
            </div>
            <span className="text-[10px] tracking-[0.15em] uppercase text-muted/40 font-sans tabular-nums hidden sm:block">
              {step + 1}/{TOTAL_STEPS}
            </span>
            <Link to="/" className="text-xs text-muted/50 hover:text-primary transition-colors font-sans">
              Cancel
            </Link>
          </div>
        </div>
      </nav>

      <div className="flex-1 flex flex-col justify-center pt-24 pb-28 section-padding">
        <div className="max-w-2xl mx-auto w-full">
          <AnimatePresence mode="wait" custom={direction}>

            {step === 0 && (
              <motion.div key="s0" custom={direction} variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}>
                <div className="mb-10">
                  <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[10px] tracking-[0.3em] uppercase text-muted/30 font-sans block mb-6">
                    Step 1
                  </motion.span>
                  <h2 className="text-3xl md:text-5xl font-display font-extrabold text-primary leading-[1.1]">
                    I am...
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { value: 'brand', emoji: '🏢', label: 'A Brand', desc: 'Company, startup, or organization looking to build or refresh their identity.' },
                    { value: 'individual', emoji: '👤', label: 'An Individual', desc: 'Personal project, freelancer, creator, or someone with an idea.' },
                  ].map((opt) => (
                    <motion.button
                      key={opt.value}
                      onClick={() => set('client_type', opt.value)}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      className={`text-left p-6 md:p-8 rounded-2xl border-2 transition-all duration-300 relative overflow-hidden ${
                        form.client_type === opt.value
                          ? 'border-primary bg-primary/[0.03]'
                          : 'border-border/60 hover:border-primary/20'
                      }`}
                    >
                      <span className="text-2xl mb-4 block">{opt.emoji}</span>
                      <span className="text-xl md:text-2xl font-display font-bold text-primary block mb-2">
                        {opt.label}
                      </span>
                      <span className="text-sm text-muted/60 font-sans leading-relaxed block">{opt.desc}</span>
                      {form.client_type === opt.value && (
                        <motion.div
                          layoutId="clientCheck"
                          className="absolute top-4 right-4 w-6 h-6 rounded-full bg-primary flex items-center justify-center"
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: 'spring', damping: 15 }}
                        >
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round"><path d="M5 13l4 4L19 7" /></svg>
                        </motion.div>
                      )}
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div key="s1" custom={direction} variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}>
                <div className="mb-10">
                  <span className="text-[10px] tracking-[0.3em] uppercase text-muted/30 font-sans block mb-6">
                    Step 2
                  </span>
                  <h2 className="text-3xl md:text-5xl font-display font-extrabold text-primary leading-[1.1]">
                    I need help with...
                  </h2>
                  <p className="text-sm text-muted/50 font-sans mt-3">Pick as many as you need.</p>
                </div>

                <div className="space-y-2">
                  {services.map((s, i) => {
                    const selected = form.project_types.includes(s.id)
                    const isOpen = detailOpen === s.id
                    return (
                      <motion.div
                        key={s.id}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.03, duration: 0.4 }}
                        className={`rounded-xl border-2 transition-all duration-300 overflow-hidden ${
                          selected
                            ? 'border-primary bg-primary/[0.02]'
                            : 'border-border/60 hover:border-primary/20'
                        }`}
                      >
                        <div className="flex items-center gap-3 p-4 md:p-5">
                          <button
                            onClick={() => toggleService(s.id)}
                            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold font-sans transition-all ${
                              selected ? 'bg-primary text-background' : 'bg-primary/5 text-primary/40'
                            }`}
                          >
                            {selected ? '✓' : String(i + 1).padStart(2, '0')}
                          </button>
                          <button onClick={() => toggleService(s.id)} className="flex-1 min-w-0 text-left">
                            <span className="text-sm font-sans font-semibold text-primary block leading-tight">{s.label}</span>
                            <span className="text-[11px] font-sans mt-0.5 block text-muted/40">{s.brief}</span>
                          </button>
                          <span className="text-[10px] font-sans text-muted/25 shrink-0 mr-2">from {fmt(s.min)}</span>
                          <button
                            onClick={(e) => { e.stopPropagation(); setDetailOpen(isOpen ? null : s.id) }}
                            className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-all text-xs ${
                              isOpen ? 'bg-primary text-background rotate-45' : 'bg-primary/5 text-primary/40 hover:bg-primary/10'
                            }`}
                          >
                            +
                          </button>
                        </div>

                        <AnimatePresence>
                          {isOpen && s.tiers && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                              className="overflow-hidden"
                            >
                              <div className="px-4 pb-4 md:px-5 md:pb-5 border-t border-border/20 pt-4">
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                  {s.tiers.map((tier) => (
                                    <div key={tier.name} className="rounded-lg bg-primary/[0.02] border border-border/30 p-3">
                                      <div className="flex items-center justify-between mb-2">
                                        <span className="text-[10px] tracking-[0.15em] uppercase text-primary font-sans font-semibold">{tier.name}</span>
                                        <span className="text-[10px] text-muted/50 font-sans">{tier.range}</span>
                                      </div>
                                      <ul className="space-y-1">
                                        {tier.includes.map((item, idx) => (
                                          <li key={idx} className="text-[11px] text-muted/60 font-sans flex items-start gap-1.5">
                                            <span className="text-primary/30 mt-0.5 shrink-0">+</span>
                                            <span>{item}</span>
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  ))}
                                </div>
                                {s.factors && (
                                  <div className="mt-3 flex flex-wrap gap-1.5">
                                    <span className="text-[9px] tracking-[0.15em] uppercase text-muted/30 font-sans mr-1">Affects price:</span>
                                    {s.factors.map((f) => (
                                      <span key={f} className="text-[10px] px-2 py-0.5 rounded-full bg-primary/5 text-primary/40 font-sans">{f}</span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    )
                  })}
                </div>

                {form.project_types.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-6 flex items-center justify-between text-xs font-sans"
                  >
                    <span className="text-muted/40">{form.project_types.length} selected</span>
                    {scope && (
                      <span className="text-primary/60">
                        Estimated range: {fmt(scope.range.min)} - {fmt(scope.range.max)}
                      </span>
                    )}
                  </motion.div>
                )}
              </motion.div>
            )}

            {step === 2 && scope && (
              <motion.div key="s2" custom={direction} variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}>
                <div className="mb-8">
                  <span className="text-[10px] tracking-[0.3em] uppercase text-muted/30 font-sans block mb-6">
                    Step 3
                  </span>
                  <h2 className="text-3xl md:text-5xl font-display font-extrabold text-primary leading-[1.1]">
                    Your estimate
                  </h2>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="p-5 rounded-xl border border-border/40 bg-primary/[0.015] mb-8"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${scope.complexity.color}`} />
                      <span className="text-[10px] tracking-[0.2em] uppercase text-muted/50 font-sans">
                        {scope.complexity.level} project
                      </span>
                    </div>
                    <span className="text-lg md:text-xl font-display font-bold text-primary">
                      {fmt(scope.range.min)} - {fmt(scope.range.max)}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {scope.services.map((s) => (
                      <span key={s.id} className="text-[10px] px-2.5 py-1 rounded-full bg-primary/5 text-primary/60 font-sans">
                        {s.label} ({fmt(s.min)}-{fmt(s.max)})
                      </span>
                    ))}
                  </div>
                </motion.div>

                <div className="mb-8">
                  <p className="text-xs tracking-[0.2em] uppercase text-muted/40 font-sans mb-4">Investment</p>
                  <div className="space-y-2">
                    {scope.budgets.map((b, i) => (
                      <motion.button
                        key={b.value}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.04 }}
                        onClick={() => set('budget', b.value)}
                        className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all duration-300 ${
                          form.budget === b.value
                            ? 'border-primary bg-primary/[0.03]'
                            : 'border-border/60 hover:border-primary/20'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors ${
                            form.budget === b.value ? 'border-primary' : 'border-border'
                          }`}>
                            {form.budget === b.value && (
                              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-2 h-2 rounded-full bg-primary" />
                            )}
                          </div>
                          <span className="text-sm font-sans font-medium text-primary">{b.label}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {b.value === 'recommended' && (
                            <span className="text-[9px] tracking-[0.1em] uppercase px-2 py-0.5 rounded-full bg-primary text-background font-sans font-medium">
                              Best value
                            </span>
                          )}
                          <span className={`text-[10px] tracking-[0.15em] uppercase font-sans ${
                            form.budget === b.value ? 'text-primary' : 'text-muted/30'
                          }`}>{b.tag}</span>
                        </div>
                      </motion.button>
                    ))}
                  </div>

                  <AnimatePresence>
                    {form.budget && form.budget !== 'discuss' && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="mt-4 p-4 rounded-xl border border-border/30 bg-primary/[0.01]">
                          <p className="text-[10px] tracking-[0.2em] uppercase text-muted/30 font-sans mb-3">
                            What you get at this tier
                          </p>
                          <div className="space-y-3">
                            {scope.services.map((s) => {
                              const tier = getTierForBudget(s, form.budget)
                              if (!tier) return null
                              return (
                                <div key={s.id} className="pb-3 last:pb-0 border-b border-border/15 last:border-0">
                                  <div className="flex items-center justify-between mb-1.5">
                                    <span className="text-xs font-sans font-semibold text-primary">{s.label}</span>
                                    <span className="text-[10px] text-muted/40 font-sans">{tier.name} {tier.range}</span>
                                  </div>
                                  <div className="flex flex-wrap gap-x-3 gap-y-1">
                                    {tier.includes.map((item, idx) => (
                                      <span key={idx} className="text-[11px] text-muted/50 font-sans flex items-center gap-1">
                                        <span className="text-green-500/60 text-[8px]">●</span> {item}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div>
                  <p className="text-xs tracking-[0.2em] uppercase text-muted/40 font-sans mb-4">Timeline</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {scope.timelines.map((t) => (
                      <button
                        key={t.value}
                        onClick={() => set('timeline', t.value)}
                        className={`relative p-4 rounded-xl border-2 transition-all duration-300 text-left ${
                          form.timeline === t.value
                            ? 'border-primary bg-primary text-background'
                            : 'border-border/60 hover:border-primary/20'
                        }`}
                      >
                        {t.recommended && (
                          <span className={`absolute -top-2 left-3 text-[8px] tracking-[0.1em] uppercase px-2 py-0.5 rounded-full font-sans font-medium ${
                            form.timeline === t.value
                              ? 'bg-background text-primary'
                              : 'bg-primary text-background'
                          }`}>
                            Ideal
                          </span>
                        )}
                        <span className="text-sm font-sans font-semibold block">{t.label}</span>
                        <span className={`text-[11px] font-sans block mt-0.5 ${
                          form.timeline === t.value ? 'text-background/60' : 'text-muted/40'
                        }`}>{t.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="s3" custom={direction} variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}>
                <div className="mb-10">
                  <span className="text-[10px] tracking-[0.3em] uppercase text-muted/30 font-sans block mb-6">
                    Step 4
                  </span>
                  <h2 className="text-3xl md:text-5xl font-display font-extrabold text-primary leading-[1.1]">
                    Almost done.
                  </h2>
                </div>

                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-muted/40 font-sans block mb-2">Name *</label>
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) => set('name', e.target.value)}
                        placeholder="Your name"
                        className="w-full bg-transparent border-b-2 border-border/60 py-3 text-primary font-sans outline-none focus:border-primary transition-colors placeholder:text-muted/20"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-muted/40 font-sans block mb-2">Email *</label>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => set('email', e.target.value)}
                        placeholder="your@email.com"
                        className="w-full bg-transparent border-b-2 border-border/60 py-3 text-primary font-sans outline-none focus:border-primary transition-colors placeholder:text-muted/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] tracking-[0.2em] uppercase text-muted/40 font-sans block mb-2">Phone number *</label>
                    <div className="flex gap-2">
                      <div className="relative" ref={codeRef}>
                        <button
                          type="button"
                          onClick={() => setCodeOpen((v) => !v)}
                          className="flex items-center gap-1.5 border-b-2 border-border/60 py-3 px-1 text-primary font-sans text-sm hover:border-primary/40 transition-colors whitespace-nowrap"
                        >
                          <span>{COUNTRY_CODES.find((c) => c.code === form.country_code)?.flag}</span>
                          <span>{form.country_code}</span>
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-muted/40"><path d="M6 9l6 6 6-6" /></svg>
                        </button>
                        <AnimatePresence>
                          {codeOpen && (
                            <motion.div
                              initial={{ opacity: 0, y: -5 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -5 }}
                              transition={{ duration: 0.15 }}
                              className="absolute top-full left-0 mt-1 bg-background border border-border/60 rounded-xl shadow-lg z-50 w-64"
                            >
                              <div className="p-2 border-b border-border/30">
                                <input
                                  ref={searchRef}
                                  type="text"
                                  value={codeSearch}
                                  onChange={(e) => setCodeSearch(e.target.value)}
                                  placeholder="Search country..."
                                  autoFocus
                                  className="w-full bg-transparent text-xs text-primary font-sans outline-none placeholder:text-muted/30 px-2 py-1.5"
                                />
                              </div>
                              <div className="max-h-52 overflow-y-auto">
                                {COUNTRY_CODES
                                  .filter((c) => {
                                    if (!codeSearch) return true
                                    const q = codeSearch.toLowerCase()
                                    return c.country.toLowerCase().includes(q) || c.code.includes(q)
                                  })
                                  .map((c) => (
                                    <button
                                      key={c.code + c.country}
                                      onClick={() => { set('country_code', c.code); setCodeOpen(false); setCodeSearch('') }}
                                      className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm font-sans hover:bg-primary/5 transition-colors text-left ${
                                        form.country_code === c.code ? 'bg-primary/5' : ''
                                      }`}
                                    >
                                      <span className="text-base">{c.flag}</span>
                                      <span className="text-primary text-xs flex-1 truncate">{c.country}</span>
                                      <span className="text-muted/40 text-[11px] tabular-nums">{c.code}</span>
                                    </button>
                                  ))
                                }
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => set('phone', e.target.value.replace(/[^0-9]/g, ''))}
                        placeholder="Phone number"
                        className="flex-1 bg-transparent border-b-2 border-border/60 py-3 text-primary font-sans outline-none focus:border-primary transition-colors placeholder:text-muted/20"
                      />
                    </div>
                  </div>

                  {form.phone && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} transition={{ duration: 0.3 }}>
                      <label className="text-[10px] tracking-[0.2em] uppercase text-muted/40 font-sans block mb-3">WhatsApp on this number?</label>
                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => set('has_whatsapp', true)}
                          className={`px-5 py-2.5 rounded-lg border-2 text-sm font-sans font-medium transition-all duration-300 ${
                            form.has_whatsapp
                              ? 'border-primary bg-primary text-background'
                              : 'border-border/60 text-muted hover:border-primary/20'
                          }`}
                        >
                          Yes
                        </button>
                        <button
                          type="button"
                          onClick={() => set('has_whatsapp', false)}
                          className={`px-5 py-2.5 rounded-lg border-2 text-sm font-sans font-medium transition-all duration-300 ${
                            !form.has_whatsapp
                              ? 'border-primary bg-primary text-background'
                              : 'border-border/60 text-muted hover:border-primary/20'
                          }`}
                        >
                          No
                        </button>
                      </div>
                      <AnimatePresence>
                        {!form.has_whatsapp && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.25 }}
                            className="mt-4"
                          >
                            <label className="text-[10px] tracking-[0.2em] uppercase text-muted/40 font-sans block mb-2">WhatsApp number</label>
                            <input
                              type="tel"
                              value={form.whatsapp}
                              onChange={(e) => set('whatsapp', e.target.value.replace(/[^0-9+]/g, ''))}
                              placeholder="WhatsApp number with country code"
                              className="w-full bg-transparent border-b-2 border-border/60 py-3 text-primary font-sans outline-none focus:border-primary transition-colors placeholder:text-muted/20"
                            />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  )}

                  <div>
                    <label className="text-[10px] tracking-[0.2em] uppercase text-muted/40 font-sans block mb-2">Project details</label>
                    <textarea
                      value={form.message}
                      onChange={(e) => set('message', e.target.value)}
                      placeholder="What are you building? Any references, goals, or context..."
                      rows={4}
                      className="w-full bg-transparent border-b-2 border-border/60 py-3 text-primary font-sans outline-none focus:border-primary transition-colors placeholder:text-muted/20 resize-none"
                    />
                  </div>
                </div>

                {scope && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-8 p-5 rounded-xl border border-border/30 bg-primary/[0.01]"
                  >
                    <p className="text-[10px] tracking-[0.2em] uppercase text-muted/30 font-sans mb-3">Your brief</p>
                    <p className="text-sm font-sans text-primary/70 leading-relaxed">
                      {form.client_type === 'brand' ? 'A brand' : 'An individual'} looking for{' '}
                      <span className="text-primary font-medium">
                        {form.project_types.map((id) => services.find((s) => s.id === id)?.label).join(', ') || '...'}
                      </span>
                      {form.timeline && scope.timelines && (
                        <>, delivered in <span className="text-primary font-medium">{scope.timelines.find((t) => t.value === form.timeline)?.label}</span></>
                      )}
                      {form.budget && scope.budgets && (
                        <>, investing <span className="text-primary font-medium">{scope.budgets.find((b) => b.value === form.budget)?.label}</span></>
                      )}
                      .
                    </p>
                  </motion.div>
                )}

                {error && <p className="text-red-500 text-sm font-sans mt-4">{error}</p>}
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 w-full section-padding py-4 bg-background/80 backdrop-blur-md border-t border-border/30 z-50">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <button
            onClick={goBack}
            disabled={step === 0}
            className="text-sm text-muted/50 hover:text-primary transition-colors font-sans disabled:opacity-0 disabled:pointer-events-none"
          >
            ← Back
          </button>

          {step < TOTAL_STEPS - 1 ? (
            <motion.button
              onClick={goNext}
              disabled={!canNext()}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-8 py-3 bg-primary text-background rounded-full text-sm font-sans font-medium transition-all duration-300 disabled:opacity-20 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              Continue
            </motion.button>
          ) : (
            <motion.button
              onClick={handleSubmit}
              disabled={!canNext() || sending}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-8 py-3 bg-primary text-background rounded-full text-sm font-sans font-medium transition-all duration-300 disabled:opacity-20 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              {sending ? 'Sending...' : 'Send brief'}
            </motion.button>
          )}
        </div>
      </div>
    </div>
  )
}
