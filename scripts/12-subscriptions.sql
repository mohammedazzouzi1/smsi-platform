
-- Subscriptions schema (plans and user subscriptions)
-- Currency: Moroccan Dirham (MAD)

CREATE TABLE IF NOT EXISTS plans (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL,
  slug VARCHAR(50) NOT NULL UNIQUE,
  price_mad DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  billing_interval ENUM('month','year') NOT NULL DEFAULT 'month',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  features JSON NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS subscriptions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  plan_id INT NOT NULL,
  status ENUM('active','canceled','past_due','trialing') NOT NULL DEFAULT 'active',
  current_period_start TIMESTAMP NULL,
  current_period_end TIMESTAMP NULL,
  cancel_at_period_end BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (plan_id) REFERENCES plans(id) ON DELETE RESTRICT,
  INDEX idx_user (user_id),
  INDEX idx_plan (plan_id),
  INDEX idx_status (status)
);

-- Seed default plans (MAD)
INSERT INTO plans (name, slug, price_mad, billing_interval, is_active, features)
VALUES
  ('Free', 'free', 0.00, 'month', TRUE, JSON_ARRAY('Basic access', 'Limited modules')),
  ('Plus', 'plus', 49.00, 'month', TRUE, JSON_ARRAY('All basic features', 'More modules', 'Email support')),
  ('Pro', 'pro', 99.00, 'month', TRUE, JSON_ARRAY('All features', 'Unlimited modules', 'Priority support'))
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  price_mad = VALUES(price_mad),
  billing_interval = VALUES(billing_interval),
  is_active = VALUES(is_active),
  features = VALUES(features);