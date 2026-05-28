import { getPool, sql } from '../config/database.js'

export async function getDashboard(req, res) {
  try {
    const pool = await getPool()
    const uid  = req.user.user_id

    const [profile, appCount, callCount, viewCount, badges] = await Promise.all([
      pool.request().input('uid', sql.Int, uid)
        .query('SELECT cp.*, u.first_name FROM CandidateProfiles cp JOIN Users u ON u.user_id = cp.user_id WHERE cp.user_id = @uid'),
      pool.request().input('uid', sql.Int, uid)
        .query('SELECT COUNT(*) AS cnt FROM JobApplications WHERE candidate_id = @uid'),
      pool.request().input('uid', sql.Int, uid)
        .query("SELECT COUNT(*) AS cnt FROM Sessions WHERE candidate_id = @uid AND status = 'completed'"),
      pool.request().input('uid', sql.Int, uid)
        .query('SELECT profile_views FROM CandidateProfiles WHERE user_id = @uid'),
      pool.request().input('uid', sql.Int, uid)
        .query('SELECT COUNT(*) AS cnt FROM CandidateBadges WHERE candidate_id = @uid'),
    ])

    const p = profile.recordset[0] || {}
    res.json({
      success: true,
      stats: {
        applications:  appCount.recordset[0]?.cnt || 0,
        calls:         callCount.recordset[0]?.cnt || 0,
        profile_views: viewCount.recordset[0]?.profile_views || 0,
        badges:        badges.recordset[0]?.cnt || 0,
      },
      readiness_score: p.readiness_score || 0,
      streak:          p.streak_days || 0,
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, message: 'Failed to load dashboard' })
  }
}

export async function completeOnboarding(req, res) {
  try {
    const pool = await getPool()
    const uid  = req.user.user_id
    const { goal, experience, skills, target_domain, target_role, location } = req.body

    await pool.request()
      .input('uid',           sql.Int,      uid)
      .input('goal',          sql.NVarChar, goal)
      .input('experience',    sql.NVarChar, experience)
      .input('skills',        sql.NVarChar, JSON.stringify(skills))
      .input('target_domain', sql.NVarChar, target_domain)
      .input('target_role',   sql.NVarChar, target_role)
      .input('location',      sql.NVarChar, location)
      .query(`
        UPDATE CandidateProfiles SET
          career_goal     = @goal,
          experience_level= @experience,
          skills          = @skills,
          target_domain   = @target_domain,
          target_role     = @target_role,
          preferred_location = @location,
          onboarding_completed = 1,
          readiness_score = readiness_score + 20,
          updated_at      = GETDATE()
        WHERE user_id = @uid
      `)

    await pool.request()
      .input('uid', sql.Int, uid)
      .query("UPDATE Users SET onboarding_completed = 1 WHERE user_id = @uid")

    res.json({ success: true, message: 'Onboarding complete' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, message: 'Onboarding failed' })
  }
}

export async function getProfile(req, res) {
  try {
    const pool = await getPool()
    const uid  = req.user.user_id
    const result = await pool.request()
      .input('uid', sql.Int, uid)
      .query(`
        SELECT u.user_id, u.first_name, u.last_name, u.email, u.phone,
               cp.headline, cp.summary, cp.linkedin_url, cp.location,
               cp.career_goal, cp.experience_level, cp.skills, cp.target_role,
               cp.target_domain, cp.preferred_location, cp.readiness_score,
               cp.resume_url, cp.profile_photo_url, cp.onboarding_completed
        FROM Users u
        JOIN CandidateProfiles cp ON cp.user_id = u.user_id
        WHERE u.user_id = @uid
      `)
    res.json({ success: true, data: result.recordset[0] })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to get profile' })
  }
}

export async function updateProfile(req, res) {
  try {
    const pool = await getPool()
    const uid  = req.user.user_id
    const { first_name, last_name, headline, summary, linkedin_url, location } = req.body

    await pool.request()
      .input('uid', sql.Int, uid)
      .input('fn', sql.NVarChar, first_name)
      .input('ln', sql.NVarChar, last_name)
      .query('UPDATE Users SET first_name=@fn, last_name=@ln WHERE user_id=@uid')

    await pool.request()
      .input('uid',          sql.Int,      uid)
      .input('headline',     sql.NVarChar, headline)
      .input('summary',      sql.NVarChar, summary)
      .input('linkedin_url', sql.NVarChar, linkedin_url)
      .input('location',     sql.NVarChar, location)
      .query(`
        UPDATE CandidateProfiles SET
          headline=@headline, summary=@summary, linkedin_url=@linkedin_url,
          location=@location, updated_at=GETDATE()
        WHERE user_id=@uid
      `)

    res.json({ success: true, message: 'Profile updated' })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Update failed' })
  }
}

export async function getProgress(req, res) {
  try {
    const pool = await getPool()
    const uid  = req.user.user_id

    const [profile, history, badges, milestones] = await Promise.all([
      pool.request().input('uid', sql.Int, uid)
        .query('SELECT readiness_score, streak_days FROM CandidateProfiles WHERE user_id=@uid'),
      pool.request().input('uid', sql.Int, uid)
        .query('SELECT TOP 30 score, recorded_at AS date FROM ScoreHistory WHERE candidate_id=@uid ORDER BY recorded_at ASC'),
      pool.request().input('uid', sql.Int, uid)
        .query('SELECT b.badge_id, b.name, b.icon FROM CandidateBadges cb JOIN Badges b ON b.badge_id = cb.badge_id WHERE cb.candidate_id=@uid'),
      pool.request().input('uid', sql.Int, uid)
        .query('SELECT milestone_id FROM CompletedMilestones WHERE candidate_id=@uid'),
    ])

    res.json({
      success: true,
      data: {
        readiness_score:      profile.recordset[0]?.readiness_score || 0,
        streak_days:          profile.recordset[0]?.streak_days || 0,
        score_history:        history.recordset,
        badges:               badges.recordset,
        completed_milestones: milestones.recordset.map((m) => m.milestone_id),
      },
    })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to get progress' })
  }
}

export async function getCallStatus(req, res) {
  try {
    const pool = await getPool()
    const result = await pool.request()
      .input('uid', sql.Int, req.user.user_id)
      .query("SELECT COUNT(*) AS cnt FROM Sessions WHERE candidate_id=@uid AND status IN ('completed','in_progress')")
    res.json({ success: true, free_call_available: result.recordset[0].cnt === 0 })
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed' })
  }
}
