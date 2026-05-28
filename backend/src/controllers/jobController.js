import { getPool, sql } from '../config/database.js'

export async function listJobs(req, res) {
  try {
    const pool = await getPool()
    const { search = '', job_type = '', page = 1, limit = 12, recommended = false } = req.query
    const offset = (parseInt(page) - 1) * parseInt(limit)

    let where = 'WHERE j.is_active = 1'
    const request = pool.request()
      .input('limit',  sql.Int, parseInt(limit))
      .input('offset', sql.Int, offset)

    if (search) {
      where += ' AND (j.title LIKE @search OR j.company_name LIKE @search OR j.description LIKE @search)'
      request.input('search', sql.NVarChar, `%${search}%`)
    }
    if (job_type) {
      where += ' AND j.job_type = @job_type'
      request.input('job_type', sql.NVarChar, job_type)
    }

    const result = await request.query(`
      SELECT j.*, DATEDIFF(day, j.posted_at, GETDATE()) AS days_ago,
             COUNT(*) OVER() AS total_count
      FROM Jobs j
      ${where}
      ORDER BY j.posted_at DESC
      OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
    `)

    res.json({
      success: true,
      data:  result.recordset,
      total: result.recordset[0]?.total_count || 0,
      page:  parseInt(page),
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, message: 'Failed to fetch jobs' })
  }
}

export async function getJob(req, res) {
  try {
    const pool = await getPool()
    const { id } = req.params
    const uid = req.user?.user_id

    const [job, applied] = await Promise.all([
      pool.request().input('id', sql.Int, id)
        .query('SELECT * FROM Jobs WHERE job_id = @id AND is_active = 1'),
      uid
        ? pool.request().input('uid', sql.Int, uid).input('jid', sql.Int, id)
            .query('SELECT 1 AS applied FROM JobApplications WHERE candidate_id=@uid AND job_id=@jid')
        : Promise.resolve({ recordset: [] }),
    ])

    if (!job.recordset.length)
      return res.status(404).json({ success: false, message: 'Job not found' })

    res.json({ success: true, data: job.recordset[0], already_applied: applied.recordset.length > 0 })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to get job' })
  }
}

export async function applyJob(req, res) {
  try {
    const pool = await getPool()
    const uid = req.user.user_id
    const jid = parseInt(req.params.id)

    const dup = await pool.request()
      .input('uid', sql.Int, uid).input('jid', sql.Int, jid)
      .query('SELECT 1 FROM JobApplications WHERE candidate_id=@uid AND job_id=@jid')
    if (dup.recordset.length)
      return res.status(409).json({ success: false, message: 'Already applied' })

    await pool.request()
      .input('uid', sql.Int, uid).input('jid', sql.Int, jid)
      .query(`
        INSERT INTO JobApplications (candidate_id, job_id, status, applied_at)
        VALUES (@uid, @jid, 'applied', GETDATE())
      `)

    // Boost readiness score +5 for applying
    await pool.request()
      .input('uid', sql.Int, uid)
      .query('UPDATE CandidateProfiles SET readiness_score = LEAST(readiness_score + 5, 100) WHERE user_id=@uid')

    res.json({ success: true, message: 'Application submitted' })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Application failed' })
  }
}

export async function createJob(req, res) {
  try {
    const pool = await getPool()
    const {
      title, company_name, description, requirements, location,
      job_type, experience_required, salary_min, salary_max, skills_required
    } = req.body

    await pool.request()
      .input('title',               sql.NVarChar, title)
      .input('company_name',        sql.NVarChar, company_name)
      .input('description',         sql.NVarChar, description)
      .input('requirements',        sql.NVarChar, requirements)
      .input('location',            sql.NVarChar, location)
      .input('job_type',            sql.NVarChar, job_type)
      .input('experience_required', sql.NVarChar, experience_required)
      .input('salary_min',          sql.Decimal,  salary_min)
      .input('salary_max',          sql.Decimal,  salary_max)
      .input('skills_required',     sql.NVarChar, JSON.stringify(skills_required))
      .input('posted_by',           sql.Int,      req.user.user_id)
      .query(`
        INSERT INTO Jobs
          (title, company_name, description, requirements, location, job_type,
           experience_required, salary_min, salary_max, skills_required, posted_by, is_active, posted_at)
        VALUES
          (@title, @company_name, @description, @requirements, @location, @job_type,
           @experience_required, @salary_min, @salary_max, @skills_required, @posted_by, 1, GETDATE())
      `)

    res.status(201).json({ success: true, message: 'Job posted' })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Job creation failed' })
  }
}
