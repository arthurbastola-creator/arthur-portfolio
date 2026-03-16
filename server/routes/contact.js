import { Router } from 'express'
import db from '../db.js'
import { verifyToken } from '../middleware/auth.js'

const router = Router()

router.post('/', (req, res) => {
  const { name, email, message } = req.body

  if (!name?.trim() || !email?.trim()) {
    return res.status(400).json({ error: 'Name and email are required' })
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Invalid email address' })
  }

  try {
    const item = db.contacts.insert({
      name: name.trim(),
      email: email.trim(),
      message: message?.trim() || null,
    })
    res.json({ ok: true, id: item.id })
  } catch {
    res.status(500).json({ error: 'Failed to save message' })
  }
})

router.get('/', verifyToken, (req, res) => {
  res.json(db.contacts.getAll())
})

router.patch('/:id', verifyToken, (req, res) => {
  const { status } = req.body
  const valid = ['new', 'read', 'replied', 'archived']
  if (!valid.includes(status)) return res.status(400).json({ error: 'Invalid status' })
  db.contacts.updateStatus(req.params.id, status)
  res.json({ ok: true })
})

router.delete('/:id', verifyToken, (req, res) => {
  db.contacts.delete(req.params.id)
  res.json({ ok: true })
})

export default router
