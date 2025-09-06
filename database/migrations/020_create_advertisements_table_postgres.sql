-- Создание таблицы для рекламных слайдов (PostgreSQL)
CREATE TABLE IF NOT EXISTS advertisements (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  image_url VARCHAR(500),
  background VARCHAR(500) DEFAULT 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  link VARCHAR(500),
  is_active BOOLEAN DEFAULT TRUE,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Создание индексов
CREATE INDEX IF NOT EXISTS idx_advertisements_active ON advertisements(is_active);
CREATE INDEX IF NOT EXISTS idx_advertisements_sort_order ON advertisements(sort_order);
CREATE INDEX IF NOT EXISTS idx_advertisements_created_at ON advertisements(created_at);

-- Функция для автоматического обновления updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Триггер для автоматического обновления updated_at
CREATE TRIGGER update_advertisements_updated_at 
    BEFORE UPDATE ON advertisements 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Вставка тестовых данных
INSERT INTO advertisements (title, description, background, link, sort_order) VALUES
('Добро пожаловать в Arendix', 'Платформа аренды декоративных элементов', 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', '', 1),
('Свадебный декор', 'Красивые украшения для вашего особенного дня', 'linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)', '/categories/1', 2),
('Фотозоны', 'Создайте незабываемые воспоминания', 'linear-gradient(135deg, #a8e6cf 0%, #1dd1a1 100%)', '/categories/2', 3)
ON CONFLICT DO NOTHING;
