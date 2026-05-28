import { getPool, sql } from '../config/database.js'

export async function listConsultants(req, res) {
  try {
    const pool = await getPool()
    const { search = '', specialization = '', sort = 'Top Rated', limit = 20, featured = false } = req.query

    let where = 'WHERE cp.is_verified = 1 AND u.is_active = 1'
    const request = pool.request().input('limit', sql.Int, parseInt(limit))

    if (search) {
      where += ' AND (u.first_name LIKE @search OR u.last_name LIKE @search OR cp.headline LIKE @search)'
      request.input('search', sql.NVarChar, `%${search}%`)
    }
    if (specialization) {
      where += ' AND cp.specializations LIKE @spec'
      request.input('spec', sql.NVarChar, `%${specialization}%`)
    }

    const orderMap = {
      'Top Rated':          'cp.rating DESC',
      'Price: Low to High': 'cp.rate_per_30_min ASC',
      'Most Popular':       'cp.total_sessions DESC',
      'Fastest Response':   'cp.avg_response_minutes ASC',
    }
    const orderBy = orderMap[sort] || 'cp.rating DESC'

    const result = await request.query(`
      SELECT TOP (@limit)
        u.user_id, u.first_name, u.last_name, u.email,
        cp.consultant_id, cp.headline, cp.bio, cp.specializations,
        cp.experience_years, cp.rating, cp.total_reviews, cp.total_sessions,
        cp.rate_per_30_min, cp.rate_per_60_min, cp.is_verified,
        cp.first_call_free, cp.is_online, cp.profile_photo_url
      FROM ConsultantProfiles cp
      JOIN Users u ON u.user_id = cp.user_id
      ${where}
      ORDER BY ${orderBy}
    `)

    const data = result.recordset.map((c) => ({
      ...c,
      specializations: (() => { try { return JSON.parse(c.specializations) } catch { return [] } })(),
    }))

    res.json({ success: true, data, total: data.length })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, message: 'Failed to list consultants' })
  }
}

export async function getConsultant(req, res) {
  try {
    const pool = await getPool()
    const { id } = req.params

    const [profile, reviews] = await Promise.all([
      pool.request().input('id', sql.Int, id).query(`
        SELECT u.user_id, u.first_name, u.last_name, u.email,
               cp.*, cp.specializations
        FROM ConsultantProfiles cp
        JOIN Users u ON u.user_id = cp.user_id
        WHERE cp.consultant_id = @id
      `),
      pool.request().input('id', sql.Int, id).query(`
        SELECT TOP 10 r.*, u.first_name + ' ' + u.last_name AS reviewer_name
        FROM Reviews r
        JOIN Users u ON u.user_id = r.reviewer_id
        WHERE r.consultant_id = @id
        ORDER BY r.created_at DESC
      `),
    ])

    if (!profile.recordset.length)
      return res.status(404).json({ success: false, message: 'Consultant not found' })

    const c = profile.recordset[0]
    c.specializations = (() => { try { return JSON.parse(c.specializations) } catch { return [] } })()
    c.reviews = reviews.recordset

    res.json({ success: true, data: c })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to get consultant' })
  }
}

export async function updateConsultantProfile(req, res) {
  try {
    const pool = await getPool()
    const uid = req.user.user_id
    const {
      headline, bio, specializations, experience_years,
      rate_per_30_min, rate_per_60_min, linkedin_url
    } = req.body

    await pool.request()
      .input('uid',              sql.Int,      uid)
      .input('headline',         sql.NVarChar, headline)
      .input('bio',              sql.NVarChar, bio)
      .input('specializations',  sql.NVarChar, JSON.stringify(specializations))
      .input('experience_years', sql.Int,      experience_years)
      .input('rate_30',          sql.Decimal,  rate_per_30_min)
      .input('rate_60',          sql.Decimal,  rate_per_60_min)
      .input('linkedin_url',     sql.NVarChar, linkedin_url)
      .query(`
        UPDATE ConsultantProfiles SET
          headline=@headline, bio=@bio, specializations=@specializations,
          experience_years=@experience_years, rate_per_30_min=@rate_30,
          rate_per_60_min=@rate_60, linkedin_url=@linkedin_url, updated_at=GETDATE()
        WHERE user_id=@uid
      `)

    res.json({ success: true, message: 'Profile updated' })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Update failed' })
  }
}

export async function getConsultantDashboard(req, res) {
  try {
    const pool = await getPool()
    const uid = req.user.user_id

    const [profile, upcoming, earnings, reviews] = await Promise.all([
      pool.request().input('uid', sql.Int, uid)
        .query('SELECT cp.*, u.first_name FROM ConsultantProfiles cp JOIN Users u ON u.user_id=cp.user_id WHERE cp.user_id=@uid'),
      pool.request().input('uid', sql.Int, uid)
        .query(`
          SELECT TOP 5 s.*, u.first_name+' '+u.last_name AS candidate_name
          FROM Sessions s JOIN Users u ON u.user_id=s.candidate_id
          WHERE s.consultant_id=@uid AND s.status='scheduled' AND s.scheduled_date >= CAST(GETDATE() AS DATE)
          ORDER BY s.scheduled_date, s.scheduled_time
        `),
      pool.request().input('uid', sql.Int, uid)
        .query(`
          SELECT
            SUM(CASE WHEN MONTH(completed_at)=MONTH(GETDATE()) AND YEAR(completed_at)=YEAR(GETDATE()) THEN consultant_earning ELSE 0 END) AS this_month,
            SUM(consultant_earning) AS total,
            COUNT(*) AS total_sessions
          FROM Sessions
          WHERE consultant_id=@uid AND status='completed'
        `),
      pool.request().input('uid', sql.Int, uid)
        .query('SELECT TOP 5 r.*, u.first_name+\' \'+u.last_name AS reviewer_name FROM Reviews r JOIN Users u ON u.user_id=r.reviewer_id WHERE r.consultant_id=@uid ORDER BY r.created_at DESC'),
    ])

    res.json({
      success: true,
      profile:          profile.recordset[0],
      upcoming_sessions: upcoming.recordset,
      earnings:         earnings.recordset[0],
      recent_reviews:   reviews.recordset,
    })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to load dashboard' })
  }
}

export async function getAvailability(req, res) {
  try {
    const pool = await getPool()
    const result = await pool.request()
      .input('uid', sql.Int, req.user.user_id)
      .query('SELECT * FROM ConsultantAvailability WHERE consultant_id=@uid ORDER BY day_of_week, start_time')
    res.json({ success: true, data: result.recordset })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed' })
  }
}

export async function setAvailability(req, res) {
  try {
    const pool = await getPool()
    const uid  = req.user.user_id
    const { slots } = req.body // [{day_of_week, start_time, end_time}]

    await pool.request().input('uid', sql.Int, uid)
      .query('DELETE FROM ConsultantAvailability WHERE consultant_id=@uid')

    for (const s of slots) {
      await pool.request()
        .input('uid',   sql.Int,      uid)
        .input('day',   sql.Int,      s.day_of_week)
        .input('start', sql.NVarChar, s.start_time)
        .input('end',   sql.NVarChar, s.end_time)
        .query('INSERT INTO ConsultantAvailability (consultant_id,day_of_week,start_time,end_time) VALUES(@uid,@day,@start,@end)')
    }
    res.json({ success: true, message: 'Availability saved' })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to save availability' })
  }
}

export async function getEarnings(req, res) {
  try {
    const pool = await getPool()
    const result = await pool.request()
      .input('uid', sql.Int, req.user.user_id)
      .query(`
        SELECT
          YEAR(completed_at) AS yr, MONTH(completed_at) AS mo,
          SUM(consultant_earning) AS amount, COUNT(*) AS sessions
        FROM Sessions
        WHERE consultant_id=@uid AND status='completed'
        GROUP BY YEAR(completed_at), MONTH(completed_at)
        ORDER BY yr DESC, mo DESC
      `)
    res.json({ success: true, data: result.recordset })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to get earnings' })
  }
}

export async function setOnlineStatus(req, res) {
  try {
    const pool = await getPool()
    const { is_online } = req.body
    await pool.request()
      .input('uid', sql.Int, req.user.user_id)
      .input('status', sql.Bit, is_online ? 1 : 0)
      .query('UPDATE ConsultantProfiles SET is_online=@status WHERE user_id=@uid')
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed' })
  }
}
