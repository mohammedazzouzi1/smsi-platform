-- 2FA (TOTP) schema migration
-- Adds columns to users table for TOTP configuration

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS totp_enabled TINYINT(1) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS totp_secret VARCHAR(128) NULL,
  ADD COLUMN IF NOT EXISTS totp_verified_at DATETIME NULL,
  ADD COLUMN IF NOT EXISTS totp_backup_codes_hash TEXT NULL;
