import { Router } from 'express'
import bcrypt from 'bcryptjs'
import db from '../db.js'
import { signToken, verifyToken } from '../middleware/auth.js'

const router = Router()

router.post('/login', (req, res) => {
  const { username, password } = req.body

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' })
  }

  const admin = db.admins.findByUsername(username)
  if (!admin || !bcrypt.compareSync(password, admin.password_hash)) {
    return res.status(401).json({ error: 'Invalid credentials' })
  }

  const token = signToken({ id: admin.id, username: admin.username })
  res.json({ token, user: { id: admin.id, username: admin.username } })
})

router.get('/me', verifyToken, (req, res) => {
  const admin = db.admins.findById(req.user.id)
  if (!admin) return res.status(404).json({ error: 'User not found' })
  res.json({ id: admin.id, username: admin.username, created_at: admin.created_at })
})

router.post('/change-password', verifyToken, (req, res) => {
  const { currentPassword, newPassword } = req.body

  if (!currentPassword || !newPassword || newPassword.length < 6) {
    return res.status(400).json({ error: 'Valid current and new password (min 6 chars) required' })
  }

  const admin = db.admins.findById(req.user.id)
  if (!bcrypt.compareSync(currentPassword, admin.password_hash)) {
    return res.status(401).json({ error: 'Current password incorrect' })
  }

  db.admins.updatePassword(admin.id, bcrypt.hashSync(newPassword, 10))
  res.json({ ok: true })
})

router.post('/change-username', verifyToken, (req, res) => {
  const { newUsername, password } = req.body

  if (!newUsername || newUsername.length < 3) {
    return res.status(400).json({ error: 'Username must be at least 3 characters' })
  }

  const admin = db.admins.findById(req.user.id)
  if (!bcrypt.compareSync(password, admin.password_hash)) {
    return res.status(401).json({ error: 'Password incorrect' })
  }

  const existing = db.admins.findByUsername(newUsername)
  if (existing && existing.id !== admin.id) {
    return res.status(400).json({ error: 'Username already taken' })
  }

  db.admins.updateUsername(admin.id, newUsername)
  const token = signToken({ id: admin.id, username: newUsername })
  res.json({ ok: true, token, user: { id: admin.id, username: newUsername } })
})

export default router
