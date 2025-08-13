-- Добавление недостающих колонок для верификации email и сброса пароля

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS email_verification_token VARCHAR(255);

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS password_reset_token VARCHAR(255);

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS password_reset_expires TIMESTAMP WITH TIME ZONE;

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS last_logout_at TIMESTAMP WITH TIME ZONE;



