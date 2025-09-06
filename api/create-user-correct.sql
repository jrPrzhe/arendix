-- Создание тестового пользователя с правильным хешем
-- Пароль: password123

INSERT INTO users (email, password_hash, first_name, last_name, role, email_verified, created_at, updated_at)
VALUES (
  'test@example.com',
  '$2b$10$hjxZJaDTKW53qu368n/lL.N0q0gzICSOUOUExvCRVsObwygPkhcom',
  'Test',
  'User',
  'client',
  true,
  NOW(),
  NOW()
);
