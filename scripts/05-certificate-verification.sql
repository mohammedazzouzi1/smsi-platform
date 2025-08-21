-- Add certificate verification fields to results table
ALTER TABLE results
  ADD COLUMN certificate_code VARCHAR(64) NULL,
  ADD COLUMN certificate_verified_at DATETIME NULL;

CREATE INDEX idx_results_certificate_code ON results (certificate_code);
