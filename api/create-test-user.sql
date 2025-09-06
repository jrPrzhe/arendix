-- Создание тестового пользователя
-- Пароль: password123 (хеш bcrypt)

INSERT INTO users (email, password_hash, first_name, last_name, role, email_verified, created_at, updated_at)
VALUES (
  'test@example.com',
  '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- password123
  'Test',
  'User',
  'client',
  true,
  NOW(),
  NOW()
)
ON CONFLICT (email) DO NOTHING;
