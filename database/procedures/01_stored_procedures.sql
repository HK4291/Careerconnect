USE HRConnectPro;
GO

-- =====================================================
--  SP: usp_BookSession
--  Books a session and returns pricing details
-- =====================================================
CREATE OR ALTER PROCEDURE usp_BookSession
    @candidate_id       INT,
    @consultant_id      INT,       -- consultant_id from ConsultantProfiles
    @scheduled_date     DATE,
    @scheduled_time     NVARCHAR(10),
    @call_type          NVARCHAR(10),
    @duration_minutes   INT,
    @topic              NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @rate        DECIMAL(10,2),
            @amount      DECIMAL(10,2),
            @is_free     BIT,
            @prev_count  INT,
            @platform    DECIMAL(10,2),
            @earning     DECIMAL(10,2),
            @session_id  INT,
            @consultant_user_id INT;

    -- Get consultant user_id and rate
    SELECT @consultant_user_id = user_id,
           @rate = CASE WHEN @duration_minutes <= 30 THEN rate_per_30_min ELSE rate_per_60_min END
    FROM ConsultantProfiles WHERE consultant_id = @consultant_id;

    -- Check free call eligibility
    SELECT @prev_count = COUNT(*)
    FROM Sessions
    WHERE candidate_id = @candidate_id
      AND status IN ('completed','in_progress','scheduled');

    SET @is_free = CASE WHEN @prev_count = 0 THEN 1 ELSE 0 END;
    SET @amount  = CASE WHEN @is_free = 1 THEN 0 ELSE @rate END;
    SET @platform = ROUND(@amount * 0.20, 2);
    SET @earning  = @amount - @platform;

    INSERT INTO Sessions
        (candidate_id, consultant_id, scheduled_date, scheduled_time, call_type,
         duration_minutes, topic, amount, platform_fee, consultant_earning,
         is_free_call, status, created_at)
    VALUES
        (@candidate_id, @consultant_user_id, @scheduled_date, @scheduled_time, @call_type,
         @duration_minutes, @topic, @amount, @platform, @earning,
         @is_free, CASE WHEN @is_free=1 THEN 'scheduled' ELSE 'pending_payment' END, GETDATE());

    SET @session_id = SCOPE_IDENTITY();

    SELECT @session_id AS session_id, @amount AS amount,
           @is_free AS is_free, @platform AS platform_fee, @earning AS consultant_earning;
END;
GO

-- =====================================================
--  SP: usp_CompleteSession
--  Called after a call ends – updates scores, stats
-- =====================================================
CREATE OR ALTER PROCEDURE usp_CompleteSession
    @session_id     INT
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @candidate_id   INT,
            @consultant_id  INT,  -- user_id
            @cprofile_id    INT,
            @old_score      INT,
            @new_score      INT,
            @earning        DECIMAL(10,2);

    SELECT @candidate_id  = candidate_id,
           @consultant_id = consultant_id,
           @earning       = consultant_earning
    FROM Sessions WHERE session_id = @session_id;

    IF @candidate_id IS NULL RETURN;

    -- Get current score
    SELECT @old_score = readiness_score FROM CandidateProfiles WHERE user_id = @candidate_id;

    -- Update session
    UPDATE Sessions SET
        status       = 'completed',
        actual_end   = GETDATE(),
        completed_at = GETDATE()
    WHERE session_id = @session_id;

    -- Boost candidate readiness score +15 for completing a call
    UPDATE CandidateProfiles SET
        readiness_score = CASE WHEN readiness_score + 15 > 100 THEN 100 ELSE readiness_score + 15 END,
        streak_days     = streak_days + 1
    WHERE user_id = @candidate_id;

    SELECT @new_score = readiness_score FROM CandidateProfiles WHERE user_id = @candidate_id;

    -- Record score change
    INSERT INTO ScoreHistory (candidate_id, score, reason, recorded_at)
    VALUES (@candidate_id, @new_score, 'Completed consultant call', GETDATE());

    INSERT INTO SessionScoreChanges (session_id, candidate_id, score_before, score_after)
    VALUES (@session_id, @candidate_id, @old_score, @new_score);

    -- Update consultant stats
    SELECT @cprofile_id = consultant_id FROM ConsultantProfiles WHERE user_id = @consultant_id;
    UPDATE ConsultantProfiles SET
        total_sessions   = total_sessions + 1,
        total_earnings   = total_earnings + @earning
    WHERE consultant_id = @cprofile_id;

    -- Mark milestone 3 (First call) if first time
    IF NOT EXISTS (SELECT 1 FROM CompletedMilestones WHERE candidate_id=@candidate_id AND milestone_id=3)
    BEGIN
        INSERT INTO CompletedMilestones (candidate_id, milestone_id) VALUES (@candidate_id, 3);
        -- Award First Call badge
        INSERT INTO CandidateBadges (candidate_id, badge_id)
        SELECT @candidate_id, badge_id FROM Badges WHERE name = 'First Call' AND NOT EXISTS (
            SELECT 1 FROM CandidateBadges WHERE candidate_id=@candidate_id AND badge_id=Badges.badge_id);
    END;

    -- Send notification to candidate
    INSERT INTO Notifications (user_id, type, title, body, link)
    VALUES (@candidate_id, 'session_complete',
            '🎉 Session completed!',
            'Your readiness score just increased by 15 points. Check your progress!',
            '/candidate/progress');
END;
GO

-- =====================================================
--  SP: usp_GetCandidateDashboard
-- =====================================================
CREATE OR ALTER PROCEDURE usp_GetCandidateDashboard
    @user_id INT
AS
BEGIN
    SET NOCOUNT ON;

    -- Profile
    SELECT cp.readiness_score, cp.streak_days, cp.profile_views,
           u.first_name, u.onboarding_completed
    FROM CandidateProfiles cp
    JOIN Users u ON u.user_id = cp.user_id
    WHERE cp.user_id = @user_id;

    -- Application count
    SELECT COUNT(*) AS applications FROM JobApplications WHERE candidate_id = @user_id;

    -- Completed calls
    SELECT COUNT(*) AS calls FROM Sessions
    WHERE candidate_id = @user_id AND status = 'completed';

    -- Badges
    SELECT COUNT(*) AS badges FROM CandidateBadges WHERE candidate_id = @user_id;
END;
GO

-- =====================================================
--  SP: usp_SearchJobs
-- =====================================================
CREATE OR ALTER PROCEDURE usp_SearchJobs
    @search     NVARCHAR(300) = NULL,
    @job_type   NVARCHAR(50)  = NULL,
    @location   NVARCHAR(200) = NULL,
    @page       INT           = 1,
    @page_size  INT           = 12
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @offset INT = (@page - 1) * @page_size;

    SELECT j.*, DATEDIFF(day, j.posted_at, GETDATE()) AS days_ago,
           COUNT(*) OVER() AS total_count
    FROM Jobs j
    WHERE j.is_active = 1
      AND (@search   IS NULL OR j.title LIKE '%'+@search+'%' OR j.company_name LIKE '%'+@search+'%')
      AND (@job_type IS NULL OR j.job_type = @job_type)
      AND (@location IS NULL OR j.location LIKE '%'+@location+'%')
    ORDER BY j.posted_at DESC
    OFFSET @offset ROWS FETCH NEXT @page_size ROWS ONLY;
END;
GO

-- =====================================================
--  SP: usp_GetConsultantEarnings
-- =====================================================
CREATE OR ALTER PROCEDURE usp_GetConsultantEarnings
    @user_id INT
AS
BEGIN
    SET NOCOUNT ON;

    -- Monthly summary
    SELECT YEAR(completed_at) AS yr, MONTH(completed_at) AS mo,
           SUM(consultant_earning) AS amount, COUNT(*) AS sessions,
           DATENAME(MONTH, completed_at) + ' ' + CAST(YEAR(completed_at) AS NVARCHAR) AS label
    FROM Sessions
    WHERE consultant_id = @user_id AND status = 'completed'
    GROUP BY YEAR(completed_at), MONTH(completed_at), DATENAME(MONTH, completed_at)
    ORDER BY yr DESC, mo DESC;

    -- Lifetime totals
    SELECT ISNULL(SUM(consultant_earning),0) AS total_earned,
           COUNT(*) AS total_sessions,
           ISNULL(AVG(CAST(rating AS DECIMAL(5,2))),0) AS avg_rating
    FROM Sessions s
    LEFT JOIN Reviews r ON r.session_id = s.session_id
    WHERE s.consultant_id = @user_id AND s.status = 'completed';
END;
GO

-- =====================================================
--  SP: usp_AdminRevenueSummary
-- =====================================================
CREATE OR ALTER PROCEDURE usp_AdminRevenueSummary
AS
BEGIN
    SET NOCOUNT ON;

    SELECT YEAR(paid_at) AS yr, MONTH(paid_at) AS mo,
           DATENAME(MONTH, paid_at) + ' ' + CAST(YEAR(paid_at) AS NVARCHAR) AS label,
           SUM(amount) AS gmv,
           SUM(platform_fee) AS revenue,
           SUM(consultant_earning) AS consultant_payouts,
           COUNT(*) AS paid_sessions
    FROM Sessions
    WHERE payment_status = 'paid' AND paid_at IS NOT NULL
    GROUP BY YEAR(paid_at), MONTH(paid_at), DATENAME(MONTH, paid_at)
    ORDER BY yr DESC, mo DESC;
END;
GO

PRINT 'Stored procedures created successfully.';
GO
