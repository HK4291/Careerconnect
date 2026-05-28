import axios from 'axios'
import { getPool, sql } from '../config/database.js'

// ── Daily.co helpers ──────────────────────────────────────────────────────────
async function createDailyRoom(sessionId, expiresMin = 90) {
  if (!process.env.DAILY_API_KEY) return { url: null, name: `session-${sessionId}` }
  const expiry = Math.floor(Date.now() / 1000) + expiresMin * 60
  const { data } = await axios.post(
    'https://api.daily.co/v1/rooms',
    { name: `hrcp-${sessionId}`, properties: { exp: expiry, enable_recording: false, max_participants: 2 } },
    { headers: { Authorization: `Bearer ${process.env.DAILY_API_KEY}` } }
  )
  return data
}

async function createDailyToken(roomName, userName, isOwner = false) {
  if (!process.env.DAILY_API_KEY) return 'demo-token'
  const { data } = await axios.post(
    'https://api.daily.co/v1/meeting-tokens',
    { properties: { room_name: roomName, user_name: userName, is_owner: isOwner } },
    { headers: { Authorization: `Bearer ${process.env.DAILY_API_KEY}` } }
  )
  return data.token
}

// ── Controllers ───────────────────────────────────────────────────────────────
export async function bookSession(req, res) {
  try {
    const pool = await getPool()
    const uid  = req.user.user_id
    const {
      consultant_id, scheduled_date, scheduled_time,
      call_type = 'video', duration_minutes = 30, topic
    } = req.body

    // Get consultant rate
    const consultantRes = await pool.request()
      .input('cid', sql.Int, consultant_id)
      .query('SELECT * FROM ConsultantProfiles WHERE consultant_id=@cid')
    const consultant = consultantRes.recordset[0]
    if (!consultant) return res.status(404).json({ success: false, message: 'Consultant not found' })

    // Check free call eligibility
    const prevSessions = await pool.request().input('uid', sql.Int, uid)
      .query("SELECT COUNT(*) AS cnt FROM Sessions WHERE candidate_id=@uid AND status IN ('completed','in_progress','scheduled')")
    const isFree = prevSessions.recordset[0].cnt === 0

    const amount = isFree ? 0 : (duration_minutes === 30 ? consultant.rate_per_30_min : consultant.rate_per_60_min)
    const platformFee = Math.round(amount * 0.20)
    const consultantEarning = amount - platformFee

    // Create session
    const result = await pool.request()
      .input('candidate_id',     sql.Int,      uid)
      .input('consultant_id',    sql.Int,      consultant_id)
      .input('scheduled_date',   sql.Date,     scheduled_date)
      .input('scheduled_time',   sql.NVarChar, scheduled_time)
      .input('call_type',        sql.NVarChar, call_type)
      .input('duration_minutes', sql.Int,      duration_minutes)
      .input('topic',            sql.NVarChar, topic)
      .input('amount',           sql.Decimal,  amount)
      .input('platform_fee',     sql.Decimal,  platformFee)
      .input('consultant_earning', sql.Decimal, consultantEarning)
      .input('is_free',          sql.Bit,      isFree ? 1 : 0)
      .input('status',           sql.NVarChar, isFree || amount === 0 ? 'scheduled' : 'pending_payment')
      .query(`
        INSERT INTO Sessions
          (candidate_id, consultant_id, scheduled_date, scheduled_time, call_type,
           duration_minutes, topic, amount, platform_fee, consultant_earning,
           is_free_call, status, created_at)
        OUTPUT INSERTED.session_id
        VALUES
          (@candidate_id, @consultant_id, @scheduled_date, @scheduled_time, @call_type,
           @duration_minutes, @topic, @amount, @platform_fee, @consultant_earning,
           @is_free, @status, GETDATE())
      `)

    const sessionId = result.recordset[0].session_id

    // Create Daily.co room for free/paid-confirmed sessions
    if (isFree || amount === 0) {
      try {
        const room = await createDailyRoom(sessionId)
        await pool.request()
          .input('sid',  sql.Int,      sessionId)
          .input('url',  sql.NVarChar, room.url || `https://${process.env.DAILY_DOMAIN}/${room.name}`)
          .input('name', sql.NVarChar, room.name)
          .query('UPDATE Sessions SET daily_room_url=@url, daily_room_name=@name WHERE session_id=@sid')
      } catch (e) { console.warn('Daily.co room creation failed:', e.message) }
      return res.json({ success: true, session_id: sessionId, is_free: true })
    }

    // For paid sessions: create Razorpay order
    const Razorpay = (await import('razorpay')).default
    const rzp = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET })
    const order = await rzp.orders.create({
      amount: amount * 100,
      currency: 'INR',
      receipt: `session_${sessionId}`,
      notes: { session_id: String(sessionId) },
    })

    await pool.request()
      .input('sid', sql.Int,      sessionId)
      .input('oid', sql.NVarChar, order.id)
      .query('UPDATE Sessions SET razorpay_order_id=@oid WHERE session_id=@sid')

    res.json({ success: true, session_id: sessionId, razorpay_order_id: order.id, amount, is_free: false })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, message: 'Booking failed' })
  }
}

export async function getSession(req, res) {
  try {
    const pool = await getPool()
    const { id } = req.params
    const uid = req.user.user_id

    const result = await pool.request()
      .input('sid', sql.Int, id)
      .query(`
        SELECT s.*,
               uc.first_name+' '+uc.last_name AS candidate_name,
               uh.first_name+' '+uh.last_name AS consultant_name
        FROM Sessions s
        JOIN Users uc ON uc.user_id = s.candidate_id
        JOIN Users uh ON uh.user_id = s.consultant_id
        WHERE s.session_id = @sid
      `)

    const session = result.recordset[0]
    if (!session) return res.status(404).json({ success: false, message: 'Session not found' })

    // Generate per-user Daily token
    if (session.daily_room_name) {
      const isHost = uid === session.consultant_id
      try {
        const token = await createDailyToken(session.daily_room_name, req.user.email, isHost)
        session.daily_token = token
      } catch { session.daily_token = null }
    }

    res.json({ success: true, data: session })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to get session' })
  }
}

export async function getSessionSummary(req, res) {
  try {
    const pool = await getPool()
    const sid = parseInt(req.params.id)

    const [session, score] = await Promise.all([
      pool.request().input('sid', sql.Int, sid).query(`
        SELECT s.*, uh.first_name+' '+uh.last_name AS consultant_name
        FROM Sessions s
        JOIN Users uh ON uh.user_id = s.consultant_id
        WHERE s.session_id = @sid
      `),
      pool.request().input('sid', sql.Int, sid)
        .query('SELECT score_before, score_after FROM SessionScoreChanges WHERE session_id=@sid'),
    ])

    const s = session.recordset[0]
    const sc = score.recordset[0] || { score_before: 0, score_after: 0 }

    res.json({
      success: true,
      data: {
        ...s,
        old_score:  sc.score_before,
        new_score:  sc.score_after,
        score_gain: sc.score_after - sc.score_before,
      },
    })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed' })
  }
}

export async function submitReview(req, res) {
  try {
    const pool = await getPool()
    const uid  = req.user.user_id
    const sid  = parseInt(req.params.id)
    const { rating, review, next_steps } = req.body

    const sessionRes = await pool.request().input('sid', sql.Int, sid)
      .query('SELECT * FROM Sessions WHERE session_id=@sid')
    const session = sessionRes.recordset[0]
    if (!session) return res.status(404).json({ success: false, message: 'Session not found' })

    // Insert review
    await pool.request()
      .input('cid',    sql.Int,      session.consultant_id)
      .input('rid',    sql.Int,      uid)
      .input('sid',    sql.Int,      sid)
      .input('rating', sql.TinyInt,  rating)
      .input('review', sql.NVarChar, review)
      .query(`
        INSERT INTO Reviews (consultant_id, reviewer_id, session_id, rating, review_text, created_at)
        VALUES (@cid, @rid, @sid, @rating, @review, GETDATE())
      `)

    // Recalculate consultant rating
    await pool.request().input('cid', sql.Int, session.consultant_id).query(`
      UPDATE ConsultantProfiles
      SET rating = (SELECT AVG(CAST(rating AS FLOAT)) FROM Reviews WHERE consultant_id=@cid),
          total_reviews = (SELECT COUNT(*) FROM Reviews WHERE consultant_id=@cid)
      WHERE consultant_id=@cid
    `)

    // Award career points (+10) for completing review (Investment hook)
    await pool.request().input('uid', sql.Int, uid)
      .query('UPDATE CandidateProfiles SET readiness_score = LEAST(readiness_score+10,100) WHERE user_id=@uid')

    res.json({ success: true, message: 'Review submitted' })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Review failed' })
  }
}

export async function listMySessions(req, res) {
  try {
    const pool = await getPool()
    const uid  = req.user.user_id
    const role = req.user.role

    const col = role === 'candidate' ? 'candidate_id' : 'consultant_id'
    const result = await pool.request().input('uid', sql.Int, uid).query(`
      SELECT s.*,
             uc.first_name+' '+uc.last_name AS candidate_name,
             uh.first_name+' '+uh.last_name AS consultant_name
      FROM Sessions s
      JOIN Users uc ON uc.user_id = s.candidate_id
      JOIN Users uh ON uh.user_id = s.consultant_id
      WHERE s.${col} = @uid
      ORDER BY s.scheduled_date DESC, s.scheduled_time DESC
    `)
    res.json({ success: true, data: result.recordset })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed' })
  }
}
