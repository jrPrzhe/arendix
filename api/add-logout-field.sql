-- Добавление поля last_logout_at в таблицу users
ALTER TABLE users ADD COLUMN last_logout_at TIMESTAMP WITH TIME ZONE;

-- Создание индекса для оптимизации запросов
CREATE INDEX idx_users_last_logout_at ON users(last_logout_at);

-- Комментарий к полю
COMMENT ON COLUMN users.last_logout_at IS 'Время последнего выхода пользователя из системы'; 