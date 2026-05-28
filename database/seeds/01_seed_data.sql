USE HRConnectPro;
GO

-- ─── Demo Users ───────────────────────────────────────────────────────────────
-- Passwords are all: Demo@1234  (bcrypt hash below is for that string)
DECLARE @hash NVARCHAR(255) = '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TiGniMRXMG.Y2yBqJn6i8DvXa3oa';

-- Admin
IF NOT EXISTS (SELECT 1 FROM Users WHERE email='admin@demo.com')
INSERT INTO Users (first_name,last_name,email,password_hash,role,is_active,onboarding_completed,created_at)
VALUES ('Admin','User','admin@demo.com',@hash,'admin',1,1,GETDATE());

-- Demo Candidate
IF NOT EXISTS (SELECT 1 FROM Users WHERE email='candidate@demo.com')
BEGIN
    INSERT INTO Users (first_name,last_name,email,phone,password_hash,role,is_active,onboarding_completed,created_at)
    VALUES ('Priya','Sharma','candidate@demo.com','+91 98765 43210',@hash,'candidate',1,1,GETDATE());

    DECLARE @cand_uid INT = SCOPE_IDENTITY();
    INSERT INTO CandidateProfiles
        (user_id,headline,summary,career_goal,experience_level,skills,target_role,target_domain,
         preferred_location,readiness_score,streak_days,onboarding_completed,created_at)
    VALUES
        (@cand_uid,'Senior Data Engineer | Azure | SQL Server',
         'Passionate data engineer with 12 years of experience across banking and pharma domains.',
         'Grow in current role','Mid-level (3–7 yrs)',
         '["SQL Server","Azure","Python","SSIS","SSAS","SSRS","Power BI"]',
         'Data Warehouse Architect','Technology','Chennai',72,5,1,GETDATE());

    INSERT INTO ScoreHistory (candidate_id,score,reason) VALUES (@cand_uid,72,'Profile setup');
    INSERT INTO CompletedMilestones (candidate_id,milestone_id) VALUES
        (@cand_uid,1), (@cand_uid,2), (@cand_uid,5);
END;

-- Demo Consultant 1
IF NOT EXISTS (SELECT 1 FROM Users WHERE email='consultant@demo.com')
BEGIN
    INSERT INTO Users (first_name,last_name,email,phone,password_hash,role,is_active,onboarding_completed,created_at)
    VALUES ('Arjun','Mehta','consultant@demo.com','+91 99887 76655',@hash,'consultant',1,1,GETDATE());

    DECLARE @con1_uid INT = SCOPE_IDENTITY();
    INSERT INTO ConsultantProfiles
        (user_id,headline,bio,specializations,experience_years,rate_per_30_min,rate_per_60_min,
         is_verified,is_online,first_call_free,rating,total_reviews,total_sessions,created_at)
    VALUES
        (@con1_uid,'Senior Engineering Leader | Ex-Amazon | IIT Bombay',
         'I help engineers break into FAANG and top product companies. Former SDE-3 at Amazon with 14 years of experience.',
         '["Tech & Engineering","Data & AI","Product","System Design"]',
         14,799,1299,1,1,1,4.8,47,120,GETDATE());

    INSERT INTO ConsultantAvailability (consultant_id,day_of_week,start_time,end_time)
    SELECT consultant_id, d, '09:00', '12:00' FROM ConsultantProfiles WHERE user_id=@con1_uid
    CROSS JOIN (VALUES(1),(2),(3),(4),(5)) v(d);
END;

-- Demo Consultant 2
IF NOT EXISTS (SELECT 1 FROM Users WHERE email='consultant2@demo.com')
BEGIN
    INSERT INTO Users (first_name,last_name,email,phone,password_hash,role,is_active,onboarding_completed,created_at)
    VALUES ('Sneha','Rao','consultant2@demo.com','+91 91234 56789',@hash,'consultant',1,1,GETDATE());

    DECLARE @con2_uid INT = SCOPE_IDENTITY();
    INSERT INTO ConsultantProfiles
        (user_id,headline,bio,specializations,experience_years,rate_per_30_min,rate_per_60_min,
         is_verified,is_online,first_call_free,rating,total_reviews,total_sessions,created_at)
    VALUES
        (@con2_uid,'Data Science Lead | Ex-Flipkart | IIM Bangalore',
         'Specialise in helping candidates transition into Data Science and ML roles. 10+ years in analytics leadership.',
         '["Data & AI","Finance","HR"]',
         10,599,999,1,0,1,4.6,31,85,GETDATE());
END;

-- Demo Consultant 3
IF NOT EXISTS (SELECT 1 FROM Users WHERE email='consultant3@demo.com')
BEGIN
    INSERT INTO Users (first_name,last_name,email,phone,password_hash,role,is_active,onboarding_completed,created_at)
    VALUES ('Karthik','Subramanian','consultant3@demo.com','+91 80567 12345',@hash,'consultant',1,1,GETDATE());

    DECLARE @con3_uid INT = SCOPE_IDENTITY();
    INSERT INTO ConsultantProfiles
        (user_id,headline,bio,specializations,experience_years,rate_per_30_min,rate_per_60_min,
         is_verified,is_online,first_call_free,rating,total_reviews,total_sessions,created_at)
    VALUES
        (@con3_uid,'HR Director | Talent Acquisition Expert | LinkedIn Top Voice',
         'Helping candidates write killer resumes, ace HR rounds, and negotiate salary like a pro.',
         '["HR","Marketing","Sales"]',
         15,499,849,1,1,1,4.9,62,200,GETDATE());
END;

-- ─── Badges ───────────────────────────────────────────────────────────────────
IF NOT EXISTS (SELECT 1 FROM Badges WHERE name='First Call')
INSERT INTO Badges (name,description,icon,criteria) VALUES
    ('First Call',   'Completed your first consultant call','📞','{"type":"session_count","min":1}'),
    ('Job Seeker',   'Applied to 5 or more jobs',          '💼','{"type":"application_count","min":5}'),
    ('Go-Getter',    'Booked 3 consultant sessions',       '🚀','{"type":"session_count","min":3}'),
    ('Profile Star', 'Completed 100% of your profile',     '⭐','{"type":"profile_completion","min":100}'),
    ('Top Talent',   'Achieved 80+ Career Readiness Score','🏆','{"type":"readiness_score","min":80}');

-- ─── Sample Jobs ──────────────────────────────────────────────────────────────
IF NOT EXISTS (SELECT 1 FROM Jobs WHERE title='Senior Data Engineer')
INSERT INTO Jobs (title,company_name,description,requirements,location,job_type,experience_required,salary_min,salary_max,skills_required,is_active,posted_at)
VALUES
('Senior Data Engineer','TechCorp Solutions',
 'Build and maintain large-scale data pipelines on Azure. Work closely with data scientists and analysts to productionize ML models and analytical dashboards.',
 '5+ years in data engineering. Proficiency in Azure Data Factory, Synapse Analytics, SQL Server, Python. Experience with dbt is a plus.',
 'Chennai','Full-time','5-8 yrs',18,28,
 '["Azure","SQL Server","Python","dbt","ADF"]',1,GETDATE()),

('Data Warehouse Architect','Infosys Ltd',
 'Design and implement enterprise-grade data warehouse solutions for Fortune 500 banking clients.',
 '8+ years DWH experience. Expert in SQL Server, Star/Snowflake schema, SSAS, SSRS, SSIS.',
 'Bangalore','Full-time','8+ yrs',25,40,
 '["SQL Server","SSIS","SSAS","SSRS","Data Modelling"]',1,GETDATE()),

('Azure Synapse Analytics Engineer','Wipro Technologies',
 'Implement Synapse Analytics solutions including dedicated SQL pools, Spark, and Data Lake integration.',
 '3-6 yrs experience. Azure certifications preferred. Strong T-SQL.',
 'Hyderabad','Full-time','3-6 yrs',14,22,
 '["Azure Synapse","ADLS Gen2","PySpark","T-SQL"]',1,GETDATE()),

('BI Developer – Power BI','Hexaware Technologies',
 'Develop enterprise Power BI reports and dashboards for insurance and BFSI clients.',
 '3+ years SSRS, SSAS MDX, Power BI. Experience in banking/insurance domain preferred.',
 'Chennai','Full-time','3-5 yrs',10,16,
 '["Power BI","SSAS","SSRS","SQL Server","MDX"]',1,GETDATE()),

('Data Analyst – Remote','StartupXYZ',
 'Analyse product metrics, build dashboards, support growth team with data insights.',
 '1-3 years SQL, Excel, Tableau or Power BI.',
 'Remote','Remote','1-3 yrs',6,12,
 '["SQL","Excel","Power BI","Python"]',1,GETDATE()),

('ML Engineer','Zoho Corporation',
 'Build ML pipelines from data preparation to model deployment. Work with Python, MLflow, Azure ML.',
 '3+ years Python, Scikit-learn, model deployment.',
 'Chennai','Full-time','3-6 yrs',16,26,
 '["Python","Machine Learning","Azure ML","MLflow"]',1,GETDATE());

PRINT 'Seed data inserted successfully.';
GO
