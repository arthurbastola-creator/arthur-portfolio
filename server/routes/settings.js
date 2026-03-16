import { Router } from 'express'
import multer from 'multer'
import { extname, join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { existsSync, unlinkSync, mkdirSync } from 'fs'
import db from '../db.js'
import { verifyToken } from '../middleware/auth.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const uploadDir = join(__dirname, '..', '..', 'public', 'uploads', 'settings')
if (!existsSync(uploadDir)) mkdirSync(uploadDir, { recursive: true })

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const prefix = file.fieldname === 'favicon' ? 'favicon' : 'og-image'
    cb(null, `${prefix}${extname(file.originalname).toLowerCase()}`)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp|ico|svg/
    const ext = allowed.test(extname(file.originalname).toLowerCase())
    if (ext) cb(null, true)
    else cb(new Error('Only images allowed'))
  },
})

const uploadFields = upload.fields([
  { name: 'favicon', maxCount: 1 },
  { name: 'og_image_file', maxCount: 1 },
])

const router = Router()

router.get('/', (req, res) => {
  res.json(db.settings.get())
})

router.put('/', verifyToken, uploadFields, (req, res) => {
  const updates = {}
  const textFields = [
    'site_title', 'site_tagline', 'meta_description', 'meta_keywords',
    'meta_author', 'og_title', 'og_description', 'og_image', 'theme_color',
    'name', 'alias', 'role', 'location', 'email', 'domain',
  ]

  textFields.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field]
  })

  if (req.files?.favicon?.[0]) {
    const old = db.settings.get().favicon
    if (old) {
      const oldPath = join(__dirname, '..', '..', 'public', old)
      if (existsSync(oldPath)) unlinkSync(oldPath)
    }
    updates.favicon = `/uploads/settings/${req.files.favicon[0].filename}`
  }

  if (req.files?.og_image_file?.[0]) {
    const old = db.settings.get().og_image
    if (old && old.startsWith('/uploads')) {
      const oldPath = join(__dirname, '..', '..', 'public', old)
      if (existsSync(oldPath)) unlinkSync(oldPath)
    }
    updates.og_image = `/uploads/settings/${req.files.og_image_file[0].filename}`
  }

  const result = db.settings.update(updates)
  res.json(result)
})

export default router
