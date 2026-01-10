-- User preferences table for notifications and personalization
-- MySQL 8+

CREATE TABLE IF NOT EXISTS user_preferences (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL UNIQUE,
  locale VARCHAR(8) NULL,
  email_opt_in TINYINT(1) NOT NULL DEFAULT 1,
  push_opt_in TINYINT(1) NOT NULL DEFAULT 1,
  theme ENUM('light','dark','system') NOT NULL DEFAULT 'system',
  privacy JSON NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
