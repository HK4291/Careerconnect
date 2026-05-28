import { getPool, sql } from '../config/database.js'

export async function getAdminDashboard(req, res) {
  try {
    const pool = await getPool()
    const [users, revenue, sessions, consultants] = await Promise.all([
      pool.request().query(`
        SELECT
          COUNT(*) AS total,
          SUM(CASE WHEN role='candidate' THEN 1 ELSE 0 END) AS candidates,
          SUM(CASE WHEN role='consultant' THEN 1 ELSE 0 END) AS consultants,
          SUM(CASE WHEN DATEDIFF(day,created_at,GETDATE())<=7 THEN 1 ELSE 0 END) AS new_this_week
        FROM Users WHERE is_active=1
      `),
      pool.request().query(`
        SELECT
          ISNULL(SUM(amount),0) AS total_gmv,
          ISNULL(SUM(platform_fee),0) AS total_revenue,
          ISNULL(SUM(CASE WHEN MONTH(paid_at)=MONTH(GETDATE()) AND YEAR(paid_at)=YEAR(GETDATE()) THEN platform_fee ELSE 0 END),0) AS this_month
        FROM Sessions WHERE payment_status='paid'
      `),
      pool.request().query(`
        SELECT
          COUNT(*) AS total,
          SUM(CASE WHEN status='completed' THEN 1 ELSE 0 END) AS completed,
          SUM(CASE WHEN status='scheduled' THEN 1 ELSE 0 END) AS scheduled,
          SUM(CASE WHEN is_free_call=1 THEN 1 ELSE 0 END) AS free_calls
        FROM Sessions
      `),
      pool.request().query(`
        SELECT TOP 5 u.first_name+' '+u.last_name AS name, cp.rating, cp.total_sessions, cp.total_reviews
        FROM ConsultantProfiles cp JOIN Users u ON u.user_id=cp.user_id
        WHERE cp.is_verified=1 ORDER BY cp.total_sessions DESC
      `),
    ])

    res.json({
      success: true,
      users:       users.recordset[0],
      revenue:     revenue.recordset[0],
      sessions:    sessions.recordset[0],
      top_consultants: consultants.recordset,
    })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed' })
  }
}

export async function getPendingConsultants(req, res) {
  try {
    const pool = await getPool()
    const result = await pool.request().query(`
      SELECT cp.*, u.first_name, u.last_name, u.email, u.phone, u.created_at AS registered_at
      FROM ConsultantProfiles cp JOIN Users u ON u.user_id=cp.user_id
      WHERE cp.is_verified=0 ORDER BY u.created_at DESC
    `)
    res.json({ success: true, data: result.recordset })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed' })
  }
}

export async function approveConsultant(req, res) {
  try {
    const pool = await getPool()
    const { id } = req.params
    await pool.request().input('id', sql.Int, id)
      .query('UPDATE ConsultantProfiles SET is_verified=1, verified_at=GETDATE() WHERE consultant_id=@id')
    res.json({ success: true, message: 'Consultant approved' })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed' })
  }
}

export async function getRevenueReport(req, res) {
  try {
    const pool = await getPool()
    const result = await pool.request().query(`
      SELECT YEAR(paid_at) AS yr, MONTH(paid_at) AS mo,
             SUM(amount) AS gmv, SUM(platform_fee) AS revenue,
             COUNT(*) AS paid_sessions
      FROM Sessions WHERE payment_status='paid' AND paid_at IS NOT NULL
      GROUP BY YEAR(paid_at), MONTH(paid_at)
      ORDER BY yr DESC, mo DESC
    `)
    res.json({ success: true, data: result.recordset })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed' })
  }
}

export async function getAllUsers(req, res) {
  try {
    const pool = await getPool()
    const { role = '', page = 1, limit = 20 } = req.query
    const offset = (parseInt(page) - 1) * parseInt(limit)
    let where = 'WHERE 1=1'
    const request = pool.request().input('limit', sql.Int, parseInt(limit)).input('offset', sql.Int, offset)
    if (role) { where += ' AND role=@role'; request.input('role', sql.NVarChar, role) }

    const result = await request.query(`
      SELECT user_id, first_name, last_name, email, phone, role, is_active, created_at, last_login,
             COUNT(*) OVER() AS total_count
      FROM Users ${where}
      ORDER BY created_at DESC
      OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
    `)
    res.json({ success: true, data: result.recordset, total: result.recordset[0]?.total_count || 0 })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed' })
  }
}
