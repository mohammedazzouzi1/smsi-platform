-- Migration: add trial fields to subscriptions
ALTER TABLE subscriptions
  ADD COLUMN trial_start TIMESTAMP NULL AFTER status,
  ADD COLUMN trial_end TIMESTAMP NULL AFTER trial_start,
  ADD COLUMN trial_used BOOLEAN NOT NULL DEFAULT FALSE AFTER trial_end;
