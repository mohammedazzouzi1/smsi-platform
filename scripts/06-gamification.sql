-- Gamification and privacy scaffolding
-- Adds XP, streak, last activity, and leaderboard opt-in to users

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS xp INT DEFAULT 0,
  ADD COLUMN IF NOT EXISTS streak_count INT DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_active_date DATE NULL,
  ADD COLUMN IF NOT EXISTS leaderboard_opt_in BOOLEAN DEFAULT TRUE;
