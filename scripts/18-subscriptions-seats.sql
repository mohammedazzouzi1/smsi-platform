-- Migration: add seats capacity and members mapping
ALTER TABLE subscriptions
  ADD COLUMN seats INT NOT NULL DEFAULT 1 AFTER cancel_at_period_end,
  ADD COLUMN seats_used INT NOT NULL DEFAULT 1 AFTER seats;

CREATE TABLE IF NOT EXISTS subscription_members (
  id INT PRIMARY KEY AUTO_INCREMENT,
  subscription_id INT NOT NULL,
  user_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_member (subscription_id, user_id),
  INDEX idx_subscription (subscription_id),
  INDEX idx_user (user_id),
  FOREIGN KEY (subscription_id) REFERENCES subscriptions(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
