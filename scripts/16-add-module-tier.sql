-- Migration: add tier column to modules
ALTER TABLE modules
  ADD COLUMN tier ENUM('free', 'pro') NOT NULL DEFAULT 'free' AFTER is_active;

-- Optional index if you plan to filter by tier often
CREATE INDEX idx_modules_tier ON modules (tier);
