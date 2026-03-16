import { Router } from 'express'
import multer from 'multer'
import { dirname, join, extname } from 'path'
import { fileURLToPath } from 'url'
import { existsSync, mkdirSync, unlinkSync } from 'fs'
import db from '../db.js'
import { verifyToken } from '../middleware/auth.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const uploadDir = join(__dirname, '..', '..', 'public', 'uploads', 'portfolio')
if (!existsSync(uploadDir)) mkdirSync(uploadDir, { recursive: true })

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9)
    cb(null, unique + extname(file.originalname).toLowerCase())
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 200 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp|gif|mp4|webm|mov|svg/
    const ext = allowed.test(extname(file.originalname).toLowerCase())
    if (ext) cb(null, true)
    else cb(new Error('Only images and videos allowed'))
  },
})

const router = Router()

const VALID_CATEGORIES = ['posts', 'logos', 'videos', 'websites', 'real-websites']

router.get('/', (req, res) => {
  const items = db.portfolio.getAll()
  res.json(items)
})

router.get('/category/:category', (req, res) => {
  const { category } = req.params
  if (!VALID_CATEGORIES.includes(category)) {
    return res.status(400).json({ error: 'Invalid category' })
  }
  res.json(db.portfolio.getByCategory(category))
})

const uploadFields = upload.fields([
  { name: 'file', maxCount: 1 },
  { name: 'thumbnail', maxCount: 1 },
])

router.post('/', verifyToken, uploadFields, (req, res) => {
  const { category, title, subtitle, year, duration, url, tech } = req.body

  if (!category || !VALID_CATEGORIES.includes(category)) {
    return res.status(400).json({ error: 'Valid category required' })
  }
  if (!title?.trim()) {
    return res.status(400).json({ error: 'Title is required' })
  }

  const mainFile = req.files?.file?.[0]
  const thumbFile = req.files?.thumbnail?.[0]

  const fileUrl = mainFile ? `/uploads/portfolio/${mainFile.filename}` : null
  const thumbnailUrl = thumbFile ? `/uploads/portfolio/${thumbFile.filename}` : null
  const isVideo = mainFile
    ? /\.(mp4|webm|mov)$/i.test(mainFile.originalname)
    : false

  const item = db.portfolio.insert({
    category,
    title: title.trim(),
    subtitle: subtitle?.trim() || null,
    year: year?.trim() || new Date().getFullYear().toString(),
    file: fileUrl,
    fileType: isVideo ? 'video' : 'image',
    thumbnail: thumbnailUrl,
    duration: duration?.trim() || null,
    url: url?.trim() || null,
    tech: tech?.trim() || null,
  })

  res.json({ ok: true, item })
})

router.patch('/:id', verifyToken, uploadFields, (req, res) => {
  const existing = db.portfolio.getById(req.params.id)
  if (!existing) return res.status(404).json({ error: 'Item not found' })

  const updates = {}
  const fields = ['category', 'title', 'subtitle', 'year', 'duration', 'url', 'tech']
  fields.forEach((f) => {
    if (req.body[f] !== undefined) updates[f] = req.body[f]?.trim() || null
  })

  const mainFile = req.files?.file?.[0]
  const thumbFile = req.files?.thumbnail?.[0]

  if (mainFile) {
    if (existing.file) {
      const oldPath = join(__dirname, '..', '..', 'public', existing.file)
      try { unlinkSync(oldPath) } catch { /* */ }
    }
    updates.file = `/uploads/portfolio/${mainFile.filename}`
    updates.fileType = /\.(mp4|webm|mov)$/i.test(mainFile.originalname) ? 'video' : 'image'
  }

  if (thumbFile) {
    if (existing.thumbnail) {
      const oldPath = join(__dirname, '..', '..', 'public', existing.thumbnail)
      try { unlinkSync(oldPath) } catch { /* */ }
    }
    updates.thumbnail = `/uploads/portfolio/${thumbFile.filename}`
  }

  const item = db.portfolio.update(req.params.id, updates)
  res.json({ ok: true, item })
})

router.delete('/:id', verifyToken, (req, res) => {
  const item = db.portfolio.delete(req.params.id)
  if (item?.file) {
    const filePath = join(__dirname, '..', '..', 'public', item.file)
    try { unlinkSync(filePath) } catch { /* */ }
  }
  if (item?.thumbnail) {
    const thumbPath = join(__dirname, '..', '..', 'public', item.thumbnail)
    try { unlinkSync(thumbPath) } catch { /* */ }
  }
  res.json({ ok: true })
})

router.post('/reorder', verifyToken, (req, res) => {
  const { category, orderedIds } = req.body
  if (!category || !Array.isArray(orderedIds)) {
    return res.status(400).json({ error: 'Category and orderedIds required' })
  }
  db.portfolio.reorder(category, orderedIds)
  res.json({ ok: true })
})

export default router
