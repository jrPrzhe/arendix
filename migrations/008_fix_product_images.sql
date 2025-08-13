-- Исправление таблицы product_images
-- Создаем таблицу, если она не существует

-- Создание таблицы для изображений товаров
CREATE TABLE IF NOT EXISTS product_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    image_path VARCHAR(500) NOT NULL,
    is_primary BOOLEAN DEFAULT false,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Создание индексов для оптимизации
CREATE INDEX IF NOT EXISTS idx_product_images_product_id ON product_images(product_id);
CREATE INDEX IF NOT EXISTS idx_product_images_sort_order ON product_images(sort_order);
CREATE INDEX IF NOT EXISTS idx_product_images_is_primary ON product_images(is_primary);

-- Добавление комментариев
COMMENT ON TABLE product_images IS 'Изображения товаров';
COMMENT ON COLUMN product_images.product_id IS 'ID товара';
COMMENT ON COLUMN product_images.image_path IS 'Путь к изображению';
COMMENT ON COLUMN product_images.is_primary IS 'Главное изображение товара';
COMMENT ON COLUMN product_images.sort_order IS 'Порядок сортировки'; 
-- Создаем таблицу, если она не существует

-- Создание таблицы для изображений товаров
CREATE TABLE IF NOT EXISTS product_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    image_path VARCHAR(500) NOT NULL,
    is_primary BOOLEAN DEFAULT false,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Создание индексов для оптимизации
CREATE INDEX IF NOT EXISTS idx_product_images_product_id ON product_images(product_id);
CREATE INDEX IF NOT EXISTS idx_product_images_sort_order ON product_images(sort_order);
CREATE INDEX IF NOT EXISTS idx_product_images_is_primary ON product_images(is_primary);

-- Добавление комментариев
COMMENT ON TABLE product_images IS 'Изображения товаров';
COMMENT ON COLUMN product_images.product_id IS 'ID товара';
COMMENT ON COLUMN product_images.image_path IS 'Путь к изображению';
COMMENT ON COLUMN product_images.is_primary IS 'Главное изображение товара';
COMMENT ON COLUMN product_images.sort_order IS 'Порядок сортировки'; 