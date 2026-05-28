USE HRConnectPro;
GO

-- ─── Consultant Summary View ─────────────────────────────────────────────────
CREATE OR ALTER VIEW vw_ConsultantSummary AS
SELECT
    cp.consultant_id,
    u.user_id,
    u.first_name + ' ' + u.last_name   AS full_name,
    u.email,
    cp.headline,
    cp.specializations,
    cp.experience_years,
    cp.rate_per_30_min,
    cp.rate_per_60_min,
    cp.rating,
    cp.total_reviews,
    cp.total_sessions,
    cp.total_earnings,
    cp.is_verified,
    cp.is_online,
    cp.first_call_free,
    cp.profile_photo_url,
    u.created_at                        AS registered_at,
    cp.verified_at
FROM ConsultantProfiles cp
JOIN Users u ON u.user_id = cp.user_id
WHERE u.is_active = 1;
GO

-- ─── Candidate Summary View ──────────────────────────────────────────────────
CREATE OR ALTER VIEW vw_CandidateSummary AS
SELECT
    u.user_id,
    u.first_name + ' ' + u.last_name   AS full_name,
    u.email,
    u.phone,
    cp.headline,
    cp.experience_level,
    cp.target_role,
    cp.target_domain,
    cp.readiness_score,
    cp.streak_days,
    cp.onboarding_completed,
    u.created_at                        AS registered_at,
    u.last_login,
    (SELECT COUNT(*) FROM JobApplications ja WHERE ja.candidate_id = u.user_id) AS applications,
    (SELECT COUNT(*) FROM Sessions s WHERE s.candidate_id = u.user_id AND s.status = 'completed') AS sessions_completed
FROM CandidateProfiles cp
JOIN Users u ON u.user_id = cp.user_id
WHERE u.is_active = 1 AND u.role = 'candidate';
GO

-- ─── Revenue Summary View ────────────────────────────────────────────────────
CREATE OR ALTER VIEW vw_RevenueSummary AS
SELECT
    YEAR(s.paid_at)                     AS yr,
    MONTH(s.paid_at)                    AS mo,
    DATENAME(MONTH, s.paid_at) + ' ' + CAST(YEAR(s.paid_at) AS NVARCHAR) AS period_label,
    COUNT(*)                            AS paid_sessions,
    SUM(s.amount)                       AS gmv,
    SUM(s.platform_fee)                 AS platform_revenue,
    SUM(s.consultant_earning)           AS consultant_payouts,
    COUNT(DISTINCT s.candidate_id)      AS unique_candidates,
    COUNT(DISTINCT s.consultant_id)     AS active_consultants
FROM Sessions s
WHERE s.payment_status = 'paid'
  AND s.paid_at IS NOT NULL
GROUP BY YEAR(s.paid_at), MONTH(s.paid_at), DATENAME(MONTH, s.paid_at);
GO

-- ─── Active Sessions View ────────────────────────────────────────────────────
CREATE OR ALTER VIEW vw_UpcomingSessions AS
SELECT
    s.session_id,
    s.scheduled_date,
    s.scheduled_time,
    s.call_type,
    s.duration_minutes,
    s.status,
    s.amount,
    s.is_free_call,
    uc.first_name + ' ' + uc.last_name AS candidate_name,
    uc.email                            AS candidate_email,
    uh.first_name + ' ' + uh.last_name AS consultant_name,
    uh.email                            AS consultant_email,
    cp.rate_per_30_min,
    s.topic,
    s.daily_room_url
FROM Sessions s
JOIN Users uc ON uc.user_id = s.candidate_id
JOIN Users uh ON uh.user_id = s.consultant_id
JOIN ConsultantProfiles cp ON cp.user_id = s.consultant_id
WHERE s.status IN ('scheduled','in_progress')
  AND s.scheduled_date >= CAST(GETDATE() AS DATE);
GO

PRINT 'Views created.';
GO
