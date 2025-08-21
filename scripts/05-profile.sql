-- Profile feature migration: add avatar_url and phone_number to users
ALTER TABLE users
  ADD COLUMN avatar_url VARCHAR(255) NULL AFTER email,
  ADD COLUMN phone_number VARCHAR(32) NULL AFTER avatar_url;

-- Optional uniqueness on phone numbers (uncomment if desired)
-- ALTER TABLE users ADD UNIQUE KEY uniq_phone (phone_number);
