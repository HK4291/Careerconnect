-- ============================================================
--  HRConnect Pro – CareerOS  |  SQL Server 2019+ Schema
--  Database: HRConnectPro
-- ============================================================

USE master;
GO

IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'HRConnectPro')
    CREATE DATABASE HRConnectPro
        COLLATE SQL_Latin1_General_CP1_CI_AS;
GO

USE HRConnectPro;
GO

-- ─────────────────────────────────────────────────────────────
--  1. USERS
-- ─────────────────────────────────────────────────────────────
IF OBJECT_ID('Users','U') IS NULL
CREATE TABLE Users (
    user_id             INT IDENTITY(1,1) PRIMARY KEY,
    first_name          NVARCHAR(100)  NOT NULL,
    last_name           NVARCHAR(100)  NOT NULL,
    email               NVARCHAR(255)  NOT NULL UNIQUE,
    phone               NVARCHAR(20),
    password_hash       NVARCHAR(255)  NOT NULL,
    role                NVARCHAR(20)   NOT NULL CHECK (role IN ('candidate','consultant','admin')),
    is_active           BIT            NOT NULL DEFAULT 1,
    onboarding_completed BIT           NOT NULL DEFAULT 0,
    profile_photo_url   NVARCHAR(500),
    last_login          DATETIME2,
    created_at          DATETIME2      NOT NULL DEFAULT GETDATE(),
    updated_at          DATETIME2
);
GO

-- ─────────────────────────────────────────────────────────────
--  2. CANDIDATE PROFILES
-- ─────────────────────────────────────────────────────────────
IF OBJECT_ID('CandidateProfiles','U') IS NULL
CREATE TABLE CandidateProfiles (
    profile_id              INT IDENTITY(1,1) PRIMARY KEY,
    user_id                 INT NOT NULL UNIQUE REFERENCES Users(user_id),
    headline                NVARCHAR(300),
    summary                 NVARCHAR(MAX),
    career_goal             NVARCHAR(300),
    experience_level        NVARCHAR(100),
    skills                  NVARCHAR(MAX),          -- JSON array
    target_role             NVARCHAR(200),
    target_domain           NVARCHAR(200),
    preferred_location      NVARCHAR(200),
    linkedin_url            NVARCHAR(500),
    resume_url              NVARCHAR(500),
    profile_photo_url       NVARCHAR(500),
    location                NVARCHAR(200),
    readiness_score         INT            NOT NULL DEFAULT 10 CHECK (readiness_score BETWEEN 0 AND 100),
    streak_days             INT            NOT NULL DEFAULT 0,
    profile_views           INT            NOT NULL DEFAULT 0,
    onboarding_completed    BIT            NOT NULL DEFAULT 0,
    created_at              DATETIME2      NOT NULL DEFAULT GETDATE(),
    updated_at              DATETIME2
);
GO

-- ─────────────────────────────────────────────────────────────
--  3. CONSULTANT PROFILES
-- ─────────────────────────────────────────────────────────────
IF OBJECT_ID('ConsultantProfiles','U') IS NULL
CREATE TABLE ConsultantProfiles (
    consultant_id           INT IDENTITY(1,1) PRIMARY KEY,
    user_id                 INT NOT NULL UNIQUE REFERENCES Users(user_id),
    headline                NVARCHAR(300),
    bio                     NVARCHAR(MAX),
    specializations         NVARCHAR(MAX),          -- JSON array
    experience_years        INT            DEFAULT 0,
    rate_per_30_min         DECIMAL(10,2)  NOT NULL DEFAULT 500.00,
    rate_per_60_min         DECIMAL(10,2)  NOT NULL DEFAULT 900.00,
    is_verified             BIT            NOT NULL DEFAULT 0,
    verified_at             DATETIME2,
    is_online               BIT            NOT NULL DEFAULT 0,
    first_call_free         BIT            NOT NULL DEFAULT 1,
    rating                  DECIMAL(3,2)   DEFAULT 0.00,
    total_reviews           INT            NOT NULL DEFAULT 0,
    total_sessions          INT            NOT NULL DEFAULT 0,
    total_earnings          DECIMAL(12,2)  NOT NULL DEFAULT 0.00,
    avg_response_minutes    INT            DEFAULT 60,
    linkedin_url            NVARCHAR(500),
    profile_photo_url       NVARCHAR(500),
    created_at              DATETIME2      NOT NULL DEFAULT GETDATE(),
    updated_at              DATETIME2
);
GO

-- ─────────────────────────────────────────────────────────────
--  4. CONSULTANT AVAILABILITY
-- ─────────────────────────────────────────────────────────────
IF OBJECT_ID('ConsultantAvailability','U') IS NULL
CREATE TABLE ConsultantAvailability (
    availability_id     INT IDENTITY(1,1) PRIMARY KEY,
    consultant_id       INT NOT NULL REFERENCES ConsultantProfiles(consultant_id),
    day_of_week         TINYINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),  -- 0=Sun
    start_time          NVARCHAR(10) NOT NULL,   -- 'HH:MM'
    end_time            NVARCHAR(10) NOT NULL,
    is_active           BIT NOT NULL DEFAULT 1
);
GO

-- ─────────────────────────────────────────────────────────────
--  5. JOBS
-- ─────────────────────────────────────────────────────────────
IF OBJECT_ID('Jobs','U') IS NULL
CREATE TABLE Jobs (
    job_id              INT IDENTITY(1,1) PRIMARY KEY,
    title               NVARCHAR(300)  NOT NULL,
    company_name        NVARCHAR(200)  NOT NULL,
    description         NVARCHAR(MAX),
    requirements        NVARCHAR(MAX),
    location            NVARCHAR(200),
    job_type            NVARCHAR(50)   CHECK (job_type IN ('Full-time','Part-time','Contract','Remote','Internship')),
    experience_required NVARCHAR(100),
    salary_min          DECIMAL(10,2),
    salary_max          DECIMAL(10,2),
    skills_required     NVARCHAR(MAX),  -- JSON array
    posted_by           INT REFERENCES Users(user_id),
    is_active           BIT NOT NULL DEFAULT 1,
    application_count   INT NOT NULL DEFAULT 0,
    posted_at           DATETIME2 NOT NULL DEFAULT GETDATE(),
    expires_at          DATETIME2
);
GO

-- ─────────────────────────────────────────────────────────────
--  6. JOB APPLICATIONS
-- ─────────────────────────────────────────────────────────────
IF OBJECT_ID('JobApplications','U') IS NULL
CREATE TABLE JobApplications (
    application_id      INT IDENTITY(1,1) PRIMARY KEY,
    candidate_id        INT NOT NULL REFERENCES Users(user_id),
    job_id              INT NOT NULL REFERENCES Jobs(job_id),
    status              NVARCHAR(50) NOT NULL DEFAULT 'applied'
                        CHECK (status IN ('applied','shortlisted','interview','offered','rejected','withdrawn')),
    cover_letter        NVARCHAR(MAX),
    applied_at          DATETIME2 NOT NULL DEFAULT GETDATE(),
    updated_at          DATETIME2,
    UNIQUE (candidate_id, job_id)
);
GO

-- ─────────────────────────────────────────────────────────────
--  7. SESSIONS (Calls)
-- ─────────────────────────────────────────────────────────────
IF OBJECT_ID('Sessions','U') IS NULL
CREATE TABLE Sessions (
    session_id              INT IDENTITY(1,1) PRIMARY KEY,
    candidate_id            INT NOT NULL REFERENCES Users(user_id),
    consultant_id           INT NOT NULL REFERENCES Users(user_id),
    scheduled_date          DATE NOT NULL,
    scheduled_time          NVARCHAR(10) NOT NULL,
    call_type               NVARCHAR(10) NOT NULL CHECK (call_type IN ('audio','video')),
    duration_minutes        INT NOT NULL DEFAULT 30,
    topic                   NVARCHAR(MAX),
    status                  NVARCHAR(30) NOT NULL DEFAULT 'pending_payment'
                            CHECK (status IN ('pending_payment','scheduled','in_progress','completed','cancelled','no_show')),
    amount                  DECIMAL(10,2) NOT NULL DEFAULT 0,
    platform_fee            DECIMAL(10,2) NOT NULL DEFAULT 0,
    consultant_earning      DECIMAL(10,2) NOT NULL DEFAULT 0,
    is_free_call            BIT NOT NULL DEFAULT 0,
    payment_status          NVARCHAR(20) DEFAULT 'pending'
                            CHECK (payment_status IN ('pending','paid','refunded','failed')),
    razorpay_order_id       NVARCHAR(200),
    razorpay_payment_id     NVARCHAR(200),
    daily_room_url          NVARCHAR(500),
    daily_room_name         NVARCHAR(200),
    actual_start            DATETIME2,
    actual_end              DATETIME2,
    paid_at                 DATETIME2,
    completed_at            DATETIME2,
    created_at              DATETIME2 NOT NULL DEFAULT GETDATE()
);
GO

-- ─────────────────────────────────────────────────────────────
--  8. PAYMENTS
-- ─────────────────────────────────────────────────────────────
IF OBJECT_ID('Payments','U') IS NULL
CREATE TABLE Payments (
    payment_id              INT IDENTITY(1,1) PRIMARY KEY,
    session_id              INT NOT NULL REFERENCES Sessions(session_id),
    razorpay_payment_id     NVARCHAR(200) UNIQUE,
    razorpay_order_id       NVARCHAR(200),
    amount                  DECIMAL(10,2) NOT NULL,
    currency                NVARCHAR(5) NOT NULL DEFAULT 'INR',
    status                  NVARCHAR(20) NOT NULL DEFAULT 'pending'
                            CHECK (status IN ('pending','captured','refunded','failed')),
    refund_id               NVARCHAR(200),
    created_at              DATETIME2 NOT NULL DEFAULT GETDATE()
);
GO

-- ─────────────────────────────────────────────────────────────
--  9. REVIEWS
-- ─────────────────────────────────────────────────────────────
IF OBJECT_ID('Reviews','U') IS NULL
CREATE TABLE Reviews (
    review_id       INT IDENTITY(1,1) PRIMARY KEY,
    consultant_id   INT NOT NULL REFERENCES ConsultantProfiles(consultant_id),
    reviewer_id     INT NOT NULL REFERENCES Users(user_id),
    session_id      INT REFERENCES Sessions(session_id),
    rating          TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    review_text     NVARCHAR(MAX),
    is_visible      BIT NOT NULL DEFAULT 1,
    created_at      DATETIME2 NOT NULL DEFAULT GETDATE()
);
GO

-- ─────────────────────────────────────────────────────────────
--  10. NOTIFICATIONS
-- ─────────────────────────────────────────────────────────────
IF OBJECT_ID('Notifications','U') IS NULL
CREATE TABLE Notifications (
    notification_id     INT IDENTITY(1,1) PRIMARY KEY,
    user_id             INT NOT NULL REFERENCES Users(user_id),
    type                NVARCHAR(50) NOT NULL,  -- 'session_reminder','payment','review','job_match'
    title               NVARCHAR(300) NOT NULL,
    body                NVARCHAR(MAX),
    link                NVARCHAR(500),
    is_read             BIT NOT NULL DEFAULT 0,
    created_at          DATETIME2 NOT NULL DEFAULT GETDATE()
);
GO

-- ─────────────────────────────────────────────────────────────
--  11. SCORE HISTORY (Career Readiness Tracking)
-- ─────────────────────────────────────────────────────────────
IF OBJECT_ID('ScoreHistory','U') IS NULL
CREATE TABLE ScoreHistory (
    history_id      INT IDENTITY(1,1) PRIMARY KEY,
    candidate_id    INT NOT NULL REFERENCES Users(user_id),
    score           INT NOT NULL,
    reason          NVARCHAR(200),
    recorded_at     DATETIME2 NOT NULL DEFAULT GETDATE()
);
GO

-- ─────────────────────────────────────────────────────────────
--  12. SESSION SCORE CHANGES
-- ─────────────────────────────────────────────────────────────
IF OBJECT_ID('SessionScoreChanges','U') IS NULL
CREATE TABLE SessionScoreChanges (
    id              INT IDENTITY(1,1) PRIMARY KEY,
    session_id      INT NOT NULL REFERENCES Sessions(session_id),
    candidate_id    INT NOT NULL REFERENCES Users(user_id),
    score_before    INT NOT NULL,
    score_after     INT NOT NULL,
    created_at      DATETIME2 NOT NULL DEFAULT GETDATE()
);
GO

-- ─────────────────────────────────────────────────────────────
--  13. BADGES
-- ─────────────────────────────────────────────────────────────
IF OBJECT_ID('Badges','U') IS NULL
CREATE TABLE Badges (
    badge_id    INT IDENTITY(1,1) PRIMARY KEY,
    name        NVARCHAR(100) NOT NULL,
    description NVARCHAR(500),
    icon        NVARCHAR(10),   -- emoji
    criteria    NVARCHAR(MAX)   -- JSON rules
);
GO

IF OBJECT_ID('CandidateBadges','U') IS NULL
CREATE TABLE CandidateBadges (
    id              INT IDENTITY(1,1) PRIMARY KEY,
    candidate_id    INT NOT NULL REFERENCES Users(user_id),
    badge_id        INT NOT NULL REFERENCES Badges(badge_id),
    earned_at       DATETIME2 NOT NULL DEFAULT GETDATE(),
    UNIQUE (candidate_id, badge_id)
);
GO

-- ─────────────────────────────────────────────────────────────
--  14. COMPLETED MILESTONES
-- ─────────────────────────────────────────────────────────────
IF OBJECT_ID('CompletedMilestones','U') IS NULL
CREATE TABLE CompletedMilestones (
    id              INT IDENTITY(1,1) PRIMARY KEY,
    candidate_id    INT NOT NULL REFERENCES Users(user_id),
    milestone_id    INT NOT NULL,
    completed_at    DATETIME2 NOT NULL DEFAULT GETDATE(),
    UNIQUE (candidate_id, milestone_id)
);
GO

-- ─────────────────────────────────────────────────────────────
--  15. SAVED JOBS
-- ─────────────────────────────────────────────────────────────
IF OBJECT_ID('SavedJobs','U') IS NULL
CREATE TABLE SavedJobs (
    id              INT IDENTITY(1,1) PRIMARY KEY,
    candidate_id    INT NOT NULL REFERENCES Users(user_id),
    job_id          INT NOT NULL REFERENCES Jobs(job_id),
    saved_at        DATETIME2 NOT NULL DEFAULT GETDATE(),
    UNIQUE (candidate_id, job_id)
);
GO

PRINT 'All tables created successfully.';
GO
