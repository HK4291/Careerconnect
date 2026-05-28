import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { getPool, sql } from '../config/database.js'

function signToken(user) {
  return jwt.sign(
    { user_id: user.user_id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  )
}

function safeUser(u) {
  const { password_hash, ...rest } = u
  return rest
}

export async function register(req, res) {
  try {
    const { first_name, last_name, email, phone, password, role = 'candidate' } = req.body
    if (!['candidate','consultant'].includes(role))
      return res.status(400).json({ success: false, message: 'Invalid role' })

    const pool = await getPool()

    // Check duplicate
    const dup = await pool.request()
      .input('email', sql.NVarChar, email)
      .query('SELECT user_id FROM Users WHERE email = @email')
    if (dup.recordset.length)
      return res.status(409).json({ success: false, message: 'Email already registered' })

    const hash = await bcrypt.hash(password, 12)
    const result = await pool.request()
      .input('first_name',    sql.NVarChar, first_name)
      .input('last_name',     sql.NVarChar, last_name)
      .input('email',         sql.NVarChar, email)
      .input('phone',         sql.NVarChar, phone || null)
      .input('password_hash', sql.NVarChar, hash)
      .input('role',          sql.NVarChar, role)
      .query(`
        INSERT INTO Users (first_name, last_name, email, phone, password_hash, role, created_at)
        OUTPUT INSERTED.*
        VALUES (@first_name, @last_name, @email, @phone, @password_hash, @role, GETDATE())
      `)

    const user = result.recordset[0]

    // Create role-specific profile
    if (role === 'candidate') {
      await pool.request()
        .input('user_id', sql.Int, user.user_id)
        .query('INSERT INTO CandidateProfiles (user_id, readiness_score, created_at) VALUES (@user_id, 10, GETDATE())')
    } else if (role === 'consultant') {
      await pool.request()
        .input('user_id', sql.Int, user.user_id)
        .query('INSERT INTO ConsultantProfiles (user_id, is_verified, is_online, first_call_free, rate_per_30_min, created_at) VALUES (@user_id, 0, 0, 1, 500, GETDATE())')
    }

    res.status(201).json({ success: true, token: signToken(user), user: safeUser(user) })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, message: 'Registration failed' })
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body
    const pool = await getPool()
    const result = await pool.request()
      .input('email', sql.NVarChar, email)
      .query('SELECT * FROM Users WHERE email = @email AND is_active = 1')

    const user = result.recordset[0]
    if (!user) return res.status(401).json({ success: false, message: 'Invalid email or password' })

    const valid = await bcrypt.compare(password, user.password_hash)
    if (!valid) return res.status(401).json({ success: false, message: 'Invalid email or password' })

    // Update last login
    await pool.request()
      .input('user_id', sql.Int, user.user_id)
      .query('UPDATE Users SET last_login = GETDATE() WHERE user_id = @user_id')

    res.json({ success: true, token: signToken(user), user: safeUser(user) })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, message: 'Login failed' })
  }
}

export async function getMe(req, res) {
  try {
    const pool = await getPool()
    const result = await pool.request()
      .input('user_id', sql.Int, req.user.user_id)
      .query('SELECT * FROM Users WHERE user_id = @user_id')
    const user = result.recordset[0]
    if (!user) return res.status(404).json({ success: false, message: 'User not found' })
    res.json({ success: true, user: safeUser(user) })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch profile' })
  }
}
