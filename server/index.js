import express from 'express'
import cors from 'cors'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'
import { createServer } from 'http'
import { initDb } from './db.js'
import contactRoutes from './routes/contact.js'
import projectRoutes from './routes/projects.js'
import authRoutes from './routes/auth.js'
import portfolioRoutes from './routes/portfolio.js'
import settingsRoutes from './routes/settings.js'
import servicesRoutes from './routes/services.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json({ limit: '1mb' }))

app.use('/uploads', express.static(join(__dirname, '..', 'public', 'uploads')))

app.use('/api/contact', contactRoutes)
app.use('/api/projects', projectRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/portfolio', portfolioRoutes)
app.use('/api/settings', settingsRoutes)
app.use('/api/services', servicesRoutes)

const distPath = join(__dirname, '..', 'dist')
app.use(express.static(distPath))
app.use((req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next()
  res.sendFile(join(distPath, 'index.html'))
})

initDb()

const server = createServer(app)
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
