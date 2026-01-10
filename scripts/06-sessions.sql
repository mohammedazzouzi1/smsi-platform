-- Sessions table for tracking active users (MySQL)
CREATE TABLE IF NOT EXISTS sessions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  last_seen TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  user_agent TEXT,
  ip_address VARCHAR(45),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_user (user_id),
  INDEX idx_last_seen (last_seen),
  INDEX idx_user (user_id),
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ------------------------------------------------------------
-- Verification block (sessions) — all commented by default
-- Purpose: quick checks for existence, schema, indexes, and recent heartbeats
-- Usage: copy to a SQL client or uncomment selectively below
-- ------------------------------------------------------------

-- 1) Table existence
-- SHOW TABLES LIKE 'sessions';

-- 2) Schema details
-- DESCRIBE sessions;
-- SHOW CREATE TABLE sessions; -- or: SHOW CREATE TABLE sessions\G

-- 2b) Indexes via INFORMATION_SCHEMA
-- SELECT
--   INDEX_NAME,
--   NON_UNIQUE,
--   GROUP_CONCAT(COLUMN_NAME ORDER BY SEQ_IN_INDEX) AS columns
-- FROM INFORMATION_SCHEMA.STATISTICS
-- WHERE TABLE_SCHEMA = DATABASE()
--   AND TABLE_NAME = 'sessions'
-- GROUP BY INDEX_NAME, NON_UNIQUE
-- ORDER BY NON_UNIQUE, INDEX_NAME;
-- Expected:
-- - PK on id (auto_increment)
-- - UNIQUE on user_id (supports ON DUPLICATE KEY)
-- - INDEX on last_seen (recent analytics)

-- 3) Recent heartbeats
-- SELECT user_id, last_seen, user_agent, ip_address
-- FROM sessions
-- ORDER BY last_seen DESC
-- LIMIT 5;

-- 3b) Active users last 5 minutes
-- SELECT COUNT(*) AS active_last_5min
-- FROM sessions
-- WHERE last_seen >= NOW() - INTERVAL 5 MINUTE;

-- 3c) Details last 15 minutes
-- SELECT user_id, last_seen
-- FROM sessions
-- WHERE last_seen >= NOW() - INTERVAL 15 MINUTE
-- ORDER BY last_seen DESC;

-- 4) Optional upsert test — uncomment to run (replace 123 by a valid user_id)
-- INSERT INTO sessions (user_id, last_seen, user_agent, ip_address)
-- VALUES (123, NOW(), 'TestAgent', '127.0.0.1')
-- ON DUPLICATE KEY UPDATE last_seen = NOW(), user_agent = VALUES(user_agent), ip_address = VALUES(ip_address);
-- SELECT * FROM sessions WHERE user_id = 123;
