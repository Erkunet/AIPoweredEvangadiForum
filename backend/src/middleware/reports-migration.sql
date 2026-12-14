-- Run this against the existing forum database to apply the reporting schema
-- changes without dropping or recreating application data.
-- Select the target database before running this script.

-- Ensure the role column exists (required by admin-only report authorization).
SET @role_column_exists = (
    SELECT COUNT(*)
    FROM information_schema.columns
    WHERE table_schema = DATABASE()
      AND table_name = 'users'
      AND column_name = 'role'
);
SET @role_sql = IF(
    @role_column_exists = 0,
    'ALTER TABLE users ADD COLUMN role ENUM(''admin'', ''user'') NOT NULL DEFAULT ''user'' AFTER password_hash',
    'SELECT 1'
);
PREPARE role_statement FROM @role_sql;
EXECUTE role_statement;
DEALLOCATE PREPARE role_statement;

-- Add reporting indexes only when they do not already exist.
SET @index_exists = (SELECT COUNT(*) FROM information_schema.statistics WHERE table_schema = DATABASE() AND table_name = 'users' AND index_name = 'idx_users_created_at');
SET @index_sql = IF(@index_exists = 0, 'CREATE INDEX idx_users_created_at ON users (created_at)', 'SELECT 1');
PREPARE index_statement FROM @index_sql;
EXECUTE index_statement;
DEALLOCATE PREPARE index_statement;

SET @index_exists = (SELECT COUNT(*) FROM information_schema.statistics WHERE table_schema = DATABASE() AND table_name = 'questions' AND index_name = 'idx_questions_created_question');
SET @index_sql = IF(@index_exists = 0, 'CREATE INDEX idx_questions_created_question ON questions (created_at, question_id)', 'SELECT 1');
PREPARE index_statement FROM @index_sql;
EXECUTE index_statement;
DEALLOCATE PREPARE index_statement;

SET @index_exists = (SELECT COUNT(*) FROM information_schema.statistics WHERE table_schema = DATABASE() AND table_name = 'answers' AND index_name = 'idx_answers_created_question');
SET @index_sql = IF(@index_exists = 0, 'CREATE INDEX idx_answers_created_question ON answers (created_at, question_id)', 'SELECT 1');
PREPARE index_statement FROM @index_sql;
EXECUTE index_statement;
DEALLOCATE PREPARE index_statement;

SET @index_exists = (SELECT COUNT(*) FROM information_schema.statistics WHERE table_schema = DATABASE() AND table_name = 'bookmarks' AND index_name = 'idx_bookmarks_question_created');
SET @index_sql = IF(@index_exists = 0, 'CREATE INDEX idx_bookmarks_question_created ON bookmarks (question_id, created_at)', 'SELECT 1');
PREPARE index_statement FROM @index_sql;
EXECUTE index_statement;
DEALLOCATE PREPARE index_statement;

SET @index_exists = (SELECT COUNT(*) FROM information_schema.statistics WHERE table_schema = DATABASE() AND table_name = 'documents' AND index_name = 'idx_documents_status_created');
SET @index_sql = IF(@index_exists = 0, 'CREATE INDEX idx_documents_status_created ON documents (status, created_at)', 'SELECT 1');
PREPARE index_statement FROM @index_sql;
EXECUTE index_statement;
DEALLOCATE PREPARE index_statement;

SET @index_exists = (SELECT COUNT(*) FROM information_schema.statistics WHERE table_schema = DATABASE() AND table_name = 'notifications' AND index_name = 'idx_notifications_read_created');
SET @index_sql = IF(@index_exists = 0, 'CREATE INDEX idx_notifications_read_created ON notifications (is_read, created_at)', 'SELECT 1');
PREPARE index_statement FROM @index_sql;
EXECUTE index_statement;
DEALLOCATE PREPARE index_statement;

-- Promote your existing account to admin after confirming its email:
-- UPDATE users SET role = 'admin' WHERE email = 'your-admin-email@example.com';
