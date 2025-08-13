-- Миграция для добавления множественных адресов продавцов и опций доставки

-- 1. Создание таблицы для адресов продавцов
CREATE TABLE IF NOT EXISTS seller_addresses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL, -- Название пункта (например, "Основной офис", "Склад №1")
    address TEXT NOT NULL, -- Полный адрес
    lat DECIMAL(12, 8),
    lng DECIMAL(13, 8),
    is_active BOOLEAN DEFAULT true,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(seller_id, name)
);

-- Создание индекса для быстрого поиска адресов продавца
CREATE INDEX IF NOT EXISTS idx_seller_addresses_seller_id ON seller_addresses(seller_id);

-- 2. Добавление полей для доставки в таблицу products
ALTER TABLE products ADD COLUMN IF NOT EXISTS delivery_type VARCHAR(20) DEFAULT 'pickup'; -- 'pickup', 'delivery', 'both'
ALTER TABLE products ADD COLUMN IF NOT EXISTS delivery_cost DECIMAL(10, 2) DEFAULT 0;
ALTER TABLE products ADD COLUMN IF NOT EXISTS delivery_radius INTEGER DEFAULT 10; -- Радиус доставки в км

-- 3. Создание таблицы для связи товаров с адресами
CREATE TABLE IF NOT EXISTS product_addresses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    address_id UUID NOT NULL REFERENCES seller_addresses(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(product_id, address_id)
);

-- Создание индекса для быстрого поиска адресов товара
CREATE INDEX IF NOT EXISTS idx_product_addresses_product_id ON product_addresses(product_id);
CREATE INDEX IF NOT EXISTS idx_product_addresses_address_id ON product_addresses(address_id);

-- 4. Обновление триггера updated_at для новой таблицы
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Применение триггера к таблице seller_addresses
CREATE TRIGGER update_seller_addresses_updated_at
    BEFORE UPDATE ON seller_addresses
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- 5. Добавление комментариев к таблицам
COMMENT ON TABLE seller_addresses IS 'Адреса продавцов (пункты выдачи/самовывоза)';
COMMENT ON TABLE product_addresses IS 'Связь товаров с адресами продавцов';
COMMENT ON COLUMN products.delivery_type IS 'Тип доставки: pickup - самовывоз, delivery - доставка, both - оба варианта';
COMMENT ON COLUMN products.delivery_cost IS 'Стоимость доставки в рублях';
COMMENT ON COLUMN products.delivery_radius IS 'Радиус доставки в километрах'; 

-- 1. Создание таблицы для адресов продавцов
CREATE TABLE IF NOT EXISTS seller_addresses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL, -- Название пункта (например, "Основной офис", "Склад №1")
    address TEXT NOT NULL, -- Полный адрес
    lat DECIMAL(12, 8),
    lng DECIMAL(13, 8),
    is_active BOOLEAN DEFAULT true,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(seller_id, name)
);

-- Создание индекса для быстрого поиска адресов продавца
CREATE INDEX IF NOT EXISTS idx_seller_addresses_seller_id ON seller_addresses(seller_id);

-- 2. Добавление полей для доставки в таблицу products
ALTER TABLE products ADD COLUMN IF NOT EXISTS delivery_type VARCHAR(20) DEFAULT 'pickup'; -- 'pickup', 'delivery', 'both'
ALTER TABLE products ADD COLUMN IF NOT EXISTS delivery_cost DECIMAL(10, 2) DEFAULT 0;
ALTER TABLE products ADD COLUMN IF NOT EXISTS delivery_radius INTEGER DEFAULT 10; -- Радиус доставки в км

-- 3. Создание таблицы для связи товаров с адресами
CREATE TABLE IF NOT EXISTS product_addresses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    address_id UUID NOT NULL REFERENCES seller_addresses(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(product_id, address_id)
);

-- Создание индекса для быстрого поиска адресов товара
CREATE INDEX IF NOT EXISTS idx_product_addresses_product_id ON product_addresses(product_id);
CREATE INDEX IF NOT EXISTS idx_product_addresses_address_id ON product_addresses(address_id);

-- 4. Обновление триггера updated_at для новой таблицы
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Применение триггера к таблице seller_addresses
CREATE TRIGGER update_seller_addresses_updated_at
    BEFORE UPDATE ON seller_addresses
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- 5. Добавление комментариев к таблицам
COMMENT ON TABLE seller_addresses IS 'Адреса продавцов (пункты выдачи/самовывоза)';
COMMENT ON TABLE product_addresses IS 'Связь товаров с адресами продавцов';
COMMENT ON COLUMN products.delivery_type IS 'Тип доставки: pickup - самовывоз, delivery - доставка, both - оба варианта';
COMMENT ON COLUMN products.delivery_cost IS 'Стоимость доставки в рублях';
COMMENT ON COLUMN products.delivery_radius IS 'Радиус доставки в километрах'; 