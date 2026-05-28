import { Router } from 'express'
import { authenticate } from '../middleware/auth.js'
import { getPool, sql } from '../config/database.js'

const router = Router()
router.use(authenticate)

router.get('/', async (req, res) => {
  try {
    const pool = await getPool()
    const result = await pool.request()
      .input('uid', sql.Int, req.user.user_id)
      .query(`
        SELECT TOP 30 * FROM Notifications
        WHERE user_id=@uid ORDER BY created_at DESC
      `)
    res.json({ success: true, data: result.recordset })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed' })
  }
})

router.put('/:id/read', async (req, res) => {
  try {
    const pool = await getPool()
    await pool.request()
      .input('id',  sql.Int, parseInt(req.params.id))
      .input('uid', sql.Int, req.user.user_id)
      .query('UPDATE Notifications SET is_read=1 WHERE notification_id=@id AND user_id=@uid')
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed' })
  }
})

router.put('/read-all', async (req, res) => {
  try {
    const pool = await getPool()
    await pool.request().input('uid', sql.Int, req.user.user_id)
      .query('UPDATE Notifications SET is_read=1 WHERE user_id=@uid')
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed' })
  }
})

export default router
