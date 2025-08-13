-- Миграция для добавления настроек магазина продавца
-- 004_seller_store_settings.sql

-- Таблица для настроек категорий продавца
CREATE TABLE IF NOT EXISTS seller_category_settings (
    id SERIAL PRIMARY KEY,
    seller_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    is_visible BOOLEAN DEFAULT true,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(seller_id, category_id)
);

-- Таблица для настроек расписания работы магазина
CREATE TABLE IF NOT EXISTS seller_schedule (
    id SERIAL PRIMARY KEY,
    seller_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    day_of_week INTEGER NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6), -- 0 = воскресенье, 1 = понедельник, etc.
    is_working_day BOOLEAN DEFAULT true,
    open_time TIME,
    close_time TIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(seller_id, day_of_week)
);

-- Таблица для баннера магазина
CREATE TABLE IF NOT EXISTS seller_banners (
    id SERIAL PRIMARY KEY,
    seller_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    banner_image_url TEXT,
    banner_title TEXT,
    banner_subtitle TEXT,
    banner_button_text TEXT,
    banner_button_url TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Индексы для оптимизации
CREATE INDEX IF NOT EXISTS idx_seller_category_settings_seller_id ON seller_category_settings(seller_id);
CREATE INDEX IF NOT EXISTS idx_seller_category_settings_order ON seller_category_settings(seller_id, display_order);
CREATE INDEX IF NOT EXISTS idx_seller_schedule_seller_id ON seller_schedule(seller_id);
CREATE INDEX IF NOT EXISTS idx_seller_banners_seller_id ON seller_banners(seller_id);

-- Триггер для обновления updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_seller_category_settings_updated_at 
    BEFORE UPDATE ON seller_category_settings 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_seller_schedule_updated_at 
    BEFORE UPDATE ON seller_schedule 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_seller_banners_updated_at 
    BEFORE UPDATE ON seller_banners 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column(); 