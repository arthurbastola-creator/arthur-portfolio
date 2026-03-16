import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'
import bcrypt from 'bcryptjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const dataDir = join(__dirname, '..', 'data')
const dbPath = join(dataDir, 'db.json')

if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true })

let store = { contacts: [], project_inquiries: [], admins: [], portfolio: [], settings: {}, services: [] }

function load() {
  if (existsSync(dbPath)) {
    try {
      store = JSON.parse(readFileSync(dbPath, 'utf-8'))
    } catch {
      save()
    }
  } else {
    save()
  }
}

function save() {
  writeFileSync(dbPath, JSON.stringify(store, null, 2))
}

function nextId(collection) {
  if (collection.length === 0) return 1
  return Math.max(...collection.map((item) => item.id)) + 1
}

export function initDb() {
  load()

  if (!store.contacts) store.contacts = []
  if (!store.project_inquiries) store.project_inquiries = []
  if (!store.admins) store.admins = []
  if (!store.portfolio) store.portfolio = []
  if (!store.settings || !store.settings.site_title) {
    store.settings = {
      site_title: 'Prabachan',
      site_tagline: 'Creative Designer & Developer',
      meta_description: 'Prabachan, also known as Arthur. I design and build modern digital experiences that stand out and perform.',
      meta_keywords: 'designer, developer, portfolio, branding, web design, web development, Nepal',
      meta_author: 'Prabachan',
      og_title: 'Prabachan - Creative Portfolio',
      og_description: 'I design and build modern digital experiences that stand out and perform.',
      og_image: '',
      favicon: '',
      theme_color: '#0a0a0a',
      name: 'Prabachan',
      alias: 'Arthur',
      role: 'Designer & Developer',
      location: 'Nepal',
      email: 'mail@prabachan.com',
      domain: 'prabachan.com',
    }
    save()
  }

  if (!store.services) store.services = []
  if (store.services.length === 0) {
    store.services = [
      {
        id: 'logo', label: 'Logo & Identity', brief: 'Marks, wordmarks, visual systems', min: 200, max: 2000, weeks: [1, 2], order: 0, active: true,
        tiers: [
          { name: 'Starter', range: '$200-$500', includes: ['3 logo concepts', '2 revision rounds', 'Final logo in PNG, SVG, PDF', 'Black + white versions', 'Transparent background'] },
          { name: 'Growth', range: '$500-$1.2K', includes: ['5+ concepts explored', 'Logo + wordmark + icon variant', 'Primary + secondary color palette', 'Typography pairing', 'All file formats (AI, EPS, SVG, PNG, PDF)', 'Brand color codes (HEX, RGB, CMYK)', '4 revision rounds'] },
          { name: 'Complete', range: '$1.2K-$2K', includes: ['Unlimited explorations', 'Full identity system', 'Brand guidelines (logo usage, spacing, dos and don\'ts)', 'Business card + letterhead layout', 'Social profile kit (avatar, banner)', 'Favicon + app icon', 'Editable source files'] },
        ],
        factors: ['Number of concepts', 'Identity system scope', 'Guidelines needed', 'Stationery included'],
      },
      {
        id: 'branding', label: 'Branding', brief: 'Strategy, guidelines, brand world', min: 500, max: 5000, weeks: [2, 4], order: 1, active: true,
        tiers: [
          { name: 'Starter', range: '$500-$1.5K', includes: ['1hr brand discovery call', 'Logo design (3 concepts)', 'Color palette + typography', 'Style guide (4-6 pages)', 'Business card design'] },
          { name: 'Growth', range: '$1.5K-$3K', includes: ['Brand strategy workshop', 'Competitor analysis', 'Complete visual identity', 'Brand guidelines (15-20 pages)', '5 social media templates', 'Email signature design', 'Presentation deck template'] },
          { name: 'Complete', range: '$3K-$5K', includes: ['Market positioning research', 'Brand story + messaging framework', 'Tone of voice document', 'Comprehensive guidelines (30+ pages)', 'Full template library (social, print, web)', 'Packaging direction', 'Brand launch strategy'] },
        ],
        factors: ['Research depth', 'Number of touchpoints', 'Messaging scope', 'Template library size'],
      },
      {
        id: 'pagebuild', label: 'Page Building', brief: 'Shopify, PageFly, GemPages, Replo, Funnelish', min: 100, max: 2000, weeks: [1, 3], order: 2, active: true,
        tiers: [
          { name: 'Starter', range: '$100-$300', includes: ['1 page (landing or product)', 'Template customization', 'Mobile responsive', 'SEO meta tags', 'Platform: Shopify, PageFly, or GemPages'] },
          { name: 'Growth', range: '$300-$800', includes: ['Up to 3 custom pages', 'Custom section design (no templates)', 'Speed optimization (90+ PageSpeed)', 'Product filtering + integration', 'Mobile-first approach', 'Basic analytics setup', 'Platforms: Replo, Funnelish, Shopify 2.0'] },
          { name: 'Complete', range: '$800-$2K', includes: ['Full store or funnel (up to 10 pages)', 'Fully custom design', 'Conversion-optimized layout', 'Upsell + cross-sell sections', 'GA4 + Meta Pixel setup', 'Email capture flows', '7-day post-launch support'] },
        ],
        factors: ['Number of pages', 'Template vs custom', 'Platform choice', 'Tracking/integrations'],
      },
      {
        id: 'webdesign', label: 'Web Design', brief: 'UI/UX, landing pages, apps', min: 300, max: 3000, weeks: [1, 3], order: 3, active: true,
        tiers: [
          { name: 'Starter', range: '$300-$800', includes: ['1 page design (up to 5 sections)', 'Desktop + mobile layouts', 'Figma file delivery', '2 revision rounds'] },
          { name: 'Growth', range: '$800-$1.5K', includes: ['Up to 5 page designs', 'Custom components + icons', 'Interactive Figma prototype', 'All breakpoints (mobile, tablet, desktop)', 'Developer handoff specs', '3 revision rounds'] },
          { name: 'Complete', range: '$1.5K-$3K', includes: ['UX research + wireframes', 'User flow mapping', 'Up to 10 page designs', 'Design system + reusable components', 'Clickable prototype', 'Accessibility review', 'Unlimited revisions'] },
        ],
        factors: ['Page count', 'UX research needed', 'Prototype complexity', 'Design system scope'],
      },
      {
        id: 'webdev', label: 'Web Development', brief: 'Code, CMS, full-stack builds', min: 800, max: 8000, weeks: [2, 6], order: 4, active: true,
        tiers: [
          { name: 'Starter', range: '$800-$2K', includes: ['Up to 5 pages', 'Responsive code', 'Contact form + email setup', 'CMS for content editing', 'SEO fundamentals', 'SSL + domain + hosting setup', '1 month bug fixes'] },
          { name: 'Growth', range: '$2K-$5K', includes: ['Up to 15 pages', 'Custom admin panel / dashboard', 'API integrations', 'Database + authentication', 'Performance tuning (sub-2s load)', 'Analytics integration', '2 months support'] },
          { name: 'Complete', range: '$5K-$8K', includes: ['Full-stack application', 'Custom REST or GraphQL API', 'Payment processing (Stripe, etc.)', 'Real-time features (chat, notifications)', 'Third-party integrations', 'Automated testing', 'CI/CD deployment pipeline', '3 months support'] },
        ],
        factors: ['Page/feature count', 'Backend complexity', 'Integrations', 'Ongoing support needs'],
      },
      {
        id: 'social', label: 'Social Media', brief: 'Content, templates, campaigns', min: 100, max: 800, weeks: [1, 2], order: 5, active: true,
        tiers: [
          { name: 'Starter', range: '$100-$250', includes: ['10 feed post designs', 'Brand-consistent styling', 'Ready-to-post files (PNG/JPG)', '1 revision per post'] },
          { name: 'Growth', range: '$250-$500', includes: ['20 posts + 10 story designs', 'Carousels included', 'Content calendar', 'Editable templates (Canva or Figma)', 'Hashtag sets per post'] },
          { name: 'Complete', range: '$500-$800', includes: ['Full month (30+ posts)', 'Stories, reels covers, carousels', 'Highlight covers', 'Profile + bio optimization', 'Content strategy brief', 'All platform sizes (IG, TikTok, LinkedIn, X)', 'Scheduling-ready exports'] },
        ],
        factors: ['Post count', 'Content types (feed, story, carousel)', 'Platform count', 'Strategy depth'],
      },
      {
        id: 'video', label: 'Video & Motion', brief: 'Reels, ads, motion graphics', min: 150, max: 2000, weeks: [1, 3], order: 6, active: true,
        tiers: [
          { name: 'Starter', range: '$150-$400', includes: ['1 edited video (up to 30s)', 'Text overlays + captions', 'Licensed background music', 'Single format (9:16 or 16:9)', '1 revision'] },
          { name: 'Growth', range: '$400-$1K', includes: ['Up to 60s video', 'Custom motion graphics', 'Logo animation', 'Sound design + color grading', 'Multi-format delivery (reel, story, ad)', '2 revisions'] },
          { name: 'Complete', range: '$1K-$2K', includes: ['Full production (script to final cut)', 'Up to 90s', 'Advanced motion graphics + VFX', 'Custom sound design', 'Storyboard included', 'All formats (social, web, presentation)', 'Unlimited revisions'] },
        ],
        factors: ['Video length', 'Motion graphics complexity', 'Sound design level', 'Number of formats'],
      },
      {
        id: 'graphic', label: 'Graphic Design', brief: 'Print, packaging, illustration', min: 100, max: 1500, weeks: [1, 2], order: 7, active: true,
        tiers: [
          { name: 'Starter', range: '$100-$350', includes: ['1 design piece (flyer, poster, or banner)', 'Print-ready + digital versions', '2 revisions', 'Source file included'] },
          { name: 'Growth', range: '$350-$800', includes: ['Up to 5 design pieces', 'Consistent visual style across set', 'Print + digital formats', 'Mockup presentations', 'All source files'] },
          { name: 'Complete', range: '$800-$1.5K', includes: ['Full campaign (10+ pieces)', 'Custom illustration if needed', 'Multi-format (print, digital, large format)', 'Packaging design + dielines', 'Unlimited revisions', 'All editable source files'] },
        ],
        factors: ['Piece count', 'Print vs digital', 'Illustration needs', 'Packaging complexity'],
      },
      {
        id: 'other', label: 'Something Else', brief: 'You tell me', min: 100, max: 3000, weeks: [1, 3], order: 8, active: true,
        tiers: [
          { name: 'Starter', range: '$100-$500', includes: ['Single deliverable', 'Quick turnaround', '2 revisions', 'Final files delivered'] },
          { name: 'Growth', range: '$500-$1.5K', includes: ['Multi-part project', 'Planning + execution', 'Multiple deliverables', 'Revision rounds included'] },
          { name: 'Complete', range: '$1.5K-$3K', includes: ['Full custom project', 'Strategy + research + execution', 'Ongoing collaboration', 'All deliverables + source files'] },
        ],
        factors: ['Project scope', 'Deliverable count', 'Timeline pressure', 'Research required'],
      },
    ]
    save()
  }

  const hasAdmin = store.admins.find((a) => a.username === 'prabachan')
  if (!hasAdmin) {
    store.admins.push({
      id: nextId(store.admins),
      username: 'prabachan',
      password_hash: bcrypt.hashSync('admin123', 10),
      created_at: new Date().toISOString(),
    })
    save()
    console.log('Default admin created — username: prabachan / password: admin123')
  }
}

const db = {
  contacts: {
    insert(data) {
      const item = { id: nextId(store.contacts), ...data, status: 'new', created_at: new Date().toISOString() }
      store.contacts.push(item)
      save()
      return item
    },
    getAll() {
      return [...store.contacts].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    },
    updateStatus(id, status) {
      const item = store.contacts.find((c) => c.id === Number(id))
      if (item) { item.status = status; save() }
      return item
    },
    delete(id) {
      store.contacts = store.contacts.filter((c) => c.id !== Number(id))
      save()
    },
    count(filter) {
      return filter ? store.contacts.filter(filter).length : store.contacts.length
    },
  },

  projects: {
    insert(data) {
      const item = { id: nextId(store.project_inquiries), ...data, status: 'new', created_at: new Date().toISOString() }
      store.project_inquiries.push(item)
      save()
      return item
    },
    getAll() {
      return [...store.project_inquiries].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    },
    updateStatus(id, status) {
      const item = store.project_inquiries.find((p) => p.id === Number(id))
      if (item) { item.status = status; save() }
      return item
    },
    delete(id) {
      store.project_inquiries = store.project_inquiries.filter((p) => p.id !== Number(id))
      save()
    },
    count(filter) {
      return filter ? store.project_inquiries.filter(filter).length : store.project_inquiries.length
    },
  },

  portfolio: {
    insert(data) {
      const item = {
        id: nextId(store.portfolio),
        ...data,
        order: store.portfolio.filter((p) => p.category === data.category).length,
        created_at: new Date().toISOString(),
      }
      store.portfolio.push(item)
      save()
      return item
    },
    getAll() {
      return [...store.portfolio].sort((a, b) => a.order - b.order || new Date(b.created_at) - new Date(a.created_at))
    },
    getByCategory(category) {
      return store.portfolio
        .filter((p) => p.category === category)
        .sort((a, b) => a.order - b.order || new Date(b.created_at) - new Date(a.created_at))
    },
    getById(id) {
      return store.portfolio.find((p) => p.id === Number(id))
    },
    update(id, data) {
      const item = store.portfolio.find((p) => p.id === Number(id))
      if (item) {
        Object.assign(item, data)
        save()
      }
      return item
    },
    delete(id) {
      const item = store.portfolio.find((p) => p.id === Number(id))
      store.portfolio = store.portfolio.filter((p) => p.id !== Number(id))
      save()
      return item
    },
    reorder(category, orderedIds) {
      orderedIds.forEach((id, index) => {
        const item = store.portfolio.find((p) => p.id === id)
        if (item) item.order = index
      })
      save()
    },
  },

  admins: {
    findByUsername(username) {
      return store.admins.find((a) => a.username === username)
    },
    findById(id) {
      return store.admins.find((a) => a.id === id)
    },
    updatePassword(id, hash) {
      const admin = store.admins.find((a) => a.id === id)
      if (admin) { admin.password_hash = hash; save() }
    },
    updateUsername(id, username) {
      const admin = store.admins.find((a) => a.id === id)
      if (admin) { admin.username = username; save() }
      return admin
    },
  },

  settings: {
    get() {
      return store.settings || {}
    },
    update(data) {
      store.settings = { ...store.settings, ...data }
      save()
      return store.settings
    },
  },

  services: {
    getAll() {
      return [...(store.services || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    },
    getActive() {
      return (store.services || []).filter((s) => s.active !== false).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    },
    getById(id) {
      return (store.services || []).find((s) => s.id === id)
    },
    upsert(data) {
      if (!store.services) store.services = []
      const idx = store.services.findIndex((s) => s.id === data.id)
      if (idx >= 0) {
        store.services[idx] = { ...store.services[idx], ...data }
      } else {
        store.services.push({ ...data, order: store.services.length })
      }
      save()
      return this.getById(data.id)
    },
    delete(id) {
      store.services = (store.services || []).filter((s) => s.id !== id)
      save()
    },
    reorder(orderedIds) {
      orderedIds.forEach((id, index) => {
        const item = (store.services || []).find((s) => s.id === id)
        if (item) item.order = index
      })
      save()
    },
  },

  stats() {
    const now = new Date()
    const weekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000)
    return {
      total_projects: store.project_inquiries.length,
      new_projects: store.project_inquiries.filter((p) => p.status === 'new').length,
      total_contacts: store.contacts.length,
      new_contacts: store.contacts.filter((c) => c.status === 'new').length,
      projects_this_week: store.project_inquiries.filter((p) => new Date(p.created_at) >= weekAgo).length,
      contacts_this_week: store.contacts.filter((c) => new Date(c.created_at) >= weekAgo).length,
      total_portfolio: store.portfolio.length,
    }
  },
}

export default db
