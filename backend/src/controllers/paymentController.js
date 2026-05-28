import crypto from 'crypto'
import axios from 'axios'
import { getPool, sql } from '../config/database.js'

export async function verifyPayment(req, res) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, session_id } = req.body

    // Verify signature
    const body    = razorpay_order_id + '|' + razorpay_payment_id
    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex')

    if (expected !== razorpay_signature)
      return res.status(400).json({ success: false, message: 'Payment verification failed' })

    const pool = await getPool()

    // Mark payment
    await pool.request()
      .input('sid',        sql.Int,      parseInt(session_id))
      .input('payment_id', sql.NVarChar, razorpay_payment_id)
      .input('order_id',   sql.NVarChar, razorpay_order_id)
      .query(`
        UPDATE Sessions SET
          status = 'scheduled',
          payment_status = 'paid',
          razorpay_payment_id = @payment_id,
          paid_at = GETDATE()
        WHERE session_id = @sid
      `)

    // Create Daily.co room now that payment is confirmed
    const sessionRes = await pool.request()
      .input('sid', sql.Int, parseInt(session_id))
      .query('SELECT * FROM Sessions WHERE session_id=@sid')
    const session = sessionRes.recordset[0]

    if (session && !session.daily_room_url && process.env.DAILY_API_KEY) {
      try {
        const { data: room } = await axios.post(
          'https://api.daily.co/v1/rooms',
          { name: `hrcp-${session_id}`, properties: { exp: Math.floor(Date.now() / 1000) + 7200, max_participants: 2 } },
          { headers: { Authorization: `Bearer ${process.env.DAILY_API_KEY}` } }
        )
        await pool.request()
          .input('sid',  sql.Int,      parseInt(session_id))
          .input('url',  sql.NVarChar, room.url)
          .input('name', sql.NVarChar, room.name)
          .query('UPDATE Sessions SET daily_room_url=@url, daily_room_name=@name WHERE session_id=@sid')
      } catch (e) { console.warn('Room creation failed post-payment:', e.message) }
    }

    // Record payment transaction
    await pool.request()
      .input('sid',        sql.Int,      parseInt(session_id))
      .input('payment_id', sql.NVarChar, razorpay_payment_id)
      .input('order_id',   sql.NVarChar, razorpay_order_id)
      .input('amount',     sql.Decimal,  session?.amount || 0)
      .query(`
        INSERT INTO Payments (session_id, razorpay_payment_id, razorpay_order_id, amount, status, created_at)
        VALUES (@sid, @payment_id, @order_id, @amount, 'captured', GETDATE())
      `)

    res.json({ success: true, session_id, message: 'Payment confirmed' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, message: 'Payment processing failed' })
  }
}

export async function getPaymentHistory(req, res) {
  try {
    const pool = await getPool()
    const result = await pool.request()
      .input('uid', sql.Int, req.user.user_id)
      .query(`
        SELECT p.*, s.duration_minutes, s.call_type,
               uh.first_name+' '+uh.last_name AS consultant_name
        FROM Payments p
        JOIN Sessions s ON s.session_id = p.session_id
        JOIN Users uh ON uh.user_id = s.consultant_id
        WHERE s.candidate_id = @uid
        ORDER BY p.created_at DESC
      `)
    res.json({ success: true, data: result.recordset })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed' })
  }
}
