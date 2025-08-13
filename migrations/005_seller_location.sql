-- Добавление поля геолокации для продавцов
ALTER TABLE users ADD COLUMN IF NOT EXISTS location_lat DECIMAL(12, 8);
ALTER TABLE users ADD COLUMN IF NOT EXISTS location_lng DECIMAL(13, 8);
ALTER TABLE users ADD COLUMN IF NOT EXISTS location_address TEXT;

-- Создание индекса для быстрого поиска по геолокации
CREATE INDEX IF NOT EXISTS idx_users_location ON users(location_lat, location_lng) WHERE role = 'seller';

-- Обновление триггера updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Применение триггера к таблице users (если еще не применен)
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column(); 
ALTER TABLE users ADD COLUMN IF NOT EXISTS location_lat DECIMAL(12, 8);
ALTER TABLE users ADD COLUMN IF NOT EXISTS location_lng DECIMAL(13, 8);
ALTER TABLE users ADD COLUMN IF NOT EXISTS location_address TEXT;

-- Создание индекса для быстрого поиска по геолокации
CREATE INDEX IF NOT EXISTS idx_users_location ON users(location_lat, location_lng) WHERE role = 'seller';

-- Обновление триггера updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Применение триггера к таблице users (если еще не применен)
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column(); 