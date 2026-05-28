import express from 'express'
import http from 'http'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'
import dotenv from 'dotenv'
import { Server } from 'socket.io'
import { getPool } from './config/database.js'

// Routes
import authRoutes       from './routes/auth.js'
import candidateRoutes  from './routes/candidate.js'
import consultantRoutes from './routes/consultant.js'
import jobRoutes        from './routes/jobs.js'
import sessionRoutes    from './routes/sessions.js'
import paymentRoutes    from './routes/payments.js'
import adminRoutes      from './routes/admin.js'
import notifRoutes      from './routes/notifications.js'

dotenv.config()

const app    = express()
const server = http.createServer(app)

// Socket.io for real-time signalling & notifications
export const io = new Server(server, {
  cors: { origin: process.env.FRONTEND_URL || 'http://localhost:5173', methods: ['GET','POST'] },
})

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(helmet())
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173', credentials: true }))
app.use(morgan('dev'))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))

// Rate limiting
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, max: 30, message: 'Too many requests' }))
app.use('/api',      rateLimit({ windowMs: 15 * 60 * 1000, max: 500 }))

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth',         authRoutes)
app.use('/api/candidate',    candidateRoutes)
app.use('/api/consultants',  consultantRoutes)
app.use('/api/jobs',         jobRoutes)
app.use('/api/sessions',     sessionRoutes)
app.use('/api/payments',     paymentRoutes)
app.use('/api/admin',        adminRoutes)
app.use('/api/notifications', notifRoutes)

app.get('/api/health', (_, res) => res.json({ status: 'ok', ts: new Date() }))

// ── Socket.io ─────────────────────────────────────────────────────────────────
io.on('connection', (socket) => {
  console.log('Socket connected:', socket.id)

  socket.on('join-room', (roomId) => socket.join(roomId))
  socket.on('leave-room', (roomId) => socket.leave(roomId))

  // Call signalling
  socket.on('call-incoming', (data) => io.to(data.roomId).emit('call-incoming', data))
  socket.on('call-accepted', (data) => io.to(data.roomId).emit('call-accepted', data))
  socket.on('call-declined', (data) => io.to(data.roomId).emit('call-declined', data))
  socket.on('call-ended',    (data) => io.to(data.roomId).emit('call-ended', data))

  // Notifications
  socket.on('notify-user', (data) => io.to(`user-${data.userId}`).emit('notification', data))

  socket.on('disconnect', () => console.log('Socket disconnected:', socket.id))
})

// ── Error handler ─────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err)
  res.status(err.status || 500).json({ success: false, message: err.message || 'Internal server error' })
})

// ── Boot ──────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000
getPool()
  .then(() => server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`)))
  .catch((err) => { console.error('DB connection failed:', err); process.exit(1) })
