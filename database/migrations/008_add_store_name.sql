-- Миграция для добавления поля "Название магазина" для продавцов
-- Файл: 008_add_store_name.sql

-- Добавляем поле store_name в таблицу users
ALTER TABLE users ADD COLUMN store_name VARCHAR(255);

-- Создаем индекс для быстрого поиска по названию магазина
CREATE INDEX idx_users_store_name ON users(store_name);

-- Добавляем комментарий к полю
COMMENT ON COLUMN users.store_name IS 'Название магазина (обязательно для продавцов)';

-- Добавляем поле верификации магазина
ALTER TABLE users ADD COLUMN store_verified BOOLEAN DEFAULT FALSE;

-- Создаем индекс для поля верификации
CREATE INDEX idx_users_store_verified ON users(store_verified);

-- Добавляем комментарий к полю верификации
COMMENT ON COLUMN users.store_verified IS 'Верификация магазина (проверка с ЕГРН)';

-- Обновляем существующих продавцов, устанавливая store_name на основе ФИО
UPDATE users 
SET store_name = CONCAT(first_name, ' ', last_name) 
WHERE role = 'seller' AND store_name IS NULL;

-- Делаем поле store_name обязательным для продавцов
ALTER TABLE users 
ADD CONSTRAINT check_seller_store_name 
CHECK (
  (role = 'seller' AND store_name IS NOT NULL AND LENGTH(TRIM(store_name)) > 0) OR 
  (role != 'seller')
);
