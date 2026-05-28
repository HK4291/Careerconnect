USE HRConnectPro;
GO

-- Users
CREATE INDEX IX_Users_email  ON Users(email);
CREATE INDEX IX_Users_role   ON Users(role);

-- Jobs
CREATE INDEX IX_Jobs_active_posted ON Jobs(is_active, posted_at DESC);
CREATE INDEX IX_Jobs_type          ON Jobs(job_type);
CREATE INDEX IX_Jobs_location      ON Jobs(location);

-- Sessions
CREATE INDEX IX_Sessions_candidate  ON Sessions(candidate_id, status);
CREATE INDEX IX_Sessions_consultant ON Sessions(consultant_id, status);
CREATE INDEX IX_Sessions_date       ON Sessions(scheduled_date);
CREATE INDEX IX_Sessions_status     ON Sessions(status);

-- Consultant Profiles
CREATE INDEX IX_ConsultantProfiles_verified ON ConsultantProfiles(is_verified, rating DESC);
CREATE INDEX IX_ConsultantProfiles_online   ON ConsultantProfiles(is_online);

-- Applications
CREATE INDEX IX_Applications_candidate ON JobApplications(candidate_id, status);
CREATE INDEX IX_Applications_job       ON JobApplications(job_id);

-- Notifications
CREATE INDEX IX_Notif_user_unread ON Notifications(user_id, is_read, created_at DESC);

-- Score History
CREATE INDEX IX_ScoreHistory_candidate ON ScoreHistory(candidate_id, recorded_at);

-- Reviews
CREATE INDEX IX_Reviews_consultant ON Reviews(consultant_id, created_at DESC);

PRINT 'Indexes created.';
GO
