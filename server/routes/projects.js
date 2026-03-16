import { Router } from 'express'
import db from '../db.js'
import { verifyToken } from '../middleware/auth.js'

const router = Router()

router.post('/', (req, res) => {
  const {
    client_type, project_types, timeline, timeline_note, name, email,
    phone, whatsapp, budget, budget_tier, complexity, estimated_range,
    service_breakdown, message,
  } = req.body

  if (!name?.trim() || !email?.trim()) {
    return res.status(400).json({ error: 'Name and email are required' })
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Invalid email address' })
  }

  try {
    const item = db.projects.insert({
      client_type: client_type || null,
      project_types: Array.isArray(project_types) ? JSON.stringify(project_types) : project_types || null,
      timeline: timeline || null,
      timeline_note: timeline_note || null,
      name: name.trim(),
      email: email.trim(),
      phone: phone || null,
      whatsapp: whatsapp || null,
      budget: budget || null,
      budget_tier: budget_tier || null,
      complexity: complexity || null,
      estimated_range: estimated_range || null,
      service_breakdown: service_breakdown ? JSON.stringify(service_breakdown) : null,
      message: message?.trim() || null,
    })
    res.json({ ok: true, id: item.id })
  } catch {
    res.status(500).json({ error: 'Failed to save inquiry' })
  }
})

router.get('/', verifyToken, (req, res) => {
  res.json(db.projects.getAll())
})

router.get('/stats', verifyToken, (req, res) => {
  res.json(db.stats())
})

router.patch('/:id', verifyToken, (req, res) => {
  const { status } = req.body
  const valid = ['new', 'in_progress', 'quoted', 'completed', 'archived']
  if (!valid.includes(status)) return res.status(400).json({ error: 'Invalid status' })
  db.projects.updateStatus(req.params.id, status)
  res.json({ ok: true })
})

router.delete('/:id', verifyToken, (req, res) => {
  db.projects.delete(req.params.id)
  res.json({ ok: true })
})

export default router
