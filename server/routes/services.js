import { Router } from 'express'
import db from '../db.js'
import { verifyToken } from '../middleware/auth.js'

const router = Router()

router.get('/', (req, res) => {
  const all = req.query.all === '1'
  res.json(all ? db.services.getAll() : db.services.getActive())
})

router.put('/:id', verifyToken, (req, res) => {
  const { label, brief, min, max, weeks, tiers, factors, active, order } = req.body
  if (!label?.trim()) return res.status(400).json({ error: 'Label is required' })

  const data = {
    id: req.params.id,
    label: label.trim(),
    brief: brief?.trim() || '',
    min: Number(min) || 0,
    max: Number(max) || 0,
    weeks: Array.isArray(weeks) ? weeks.map(Number) : [1, 2],
    tiers: Array.isArray(tiers) ? tiers : [],
    factors: Array.isArray(factors) ? factors : [],
    active: active !== false,
  }
  if (order !== undefined) data.order = Number(order)

  const item = db.services.upsert(data)
  res.json(item)
})

router.post('/', verifyToken, (req, res) => {
  const { id, label, brief, min, max, weeks, tiers, factors } = req.body
  if (!id?.trim() || !label?.trim()) return res.status(400).json({ error: 'ID and label are required' })

  const existing = db.services.getById(id.trim())
  if (existing) return res.status(400).json({ error: 'Service ID already exists' })

  const item = db.services.upsert({
    id: id.trim().toLowerCase().replace(/[^a-z0-9]/g, ''),
    label: label.trim(),
    brief: brief?.trim() || '',
    min: Number(min) || 0,
    max: Number(max) || 0,
    weeks: Array.isArray(weeks) ? weeks.map(Number) : [1, 2],
    tiers: Array.isArray(tiers) ? tiers : [],
    factors: Array.isArray(factors) ? factors : [],
    active: true,
  })
  res.json(item)
})

router.delete('/:id', verifyToken, (req, res) => {
  db.services.delete(req.params.id)
  res.json({ ok: true })
})

router.post('/reorder', verifyToken, (req, res) => {
  const { ids } = req.body
  if (!Array.isArray(ids)) return res.status(400).json({ error: 'ids array required' })
  db.services.reorder(ids)
  res.json({ ok: true })
})

export default router
