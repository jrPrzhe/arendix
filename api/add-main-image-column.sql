-- Добавление столбца is_main в таблицу product_images
-- Этот столбец определяет, является ли фотография главной для товара

-- Проверяем, существует ли столбец is_main
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'product_images' 
        AND column_name = 'is_main'
    ) THEN
        -- Добавляем столбец is_main
        ALTER TABLE product_images ADD COLUMN is_main BOOLEAN DEFAULT FALSE;
        
        -- Устанавливаем первую фотографию каждого товара как главную
        UPDATE product_images 
        SET is_main = true 
        WHERE id IN (
            SELECT DISTINCT ON (product_id) id
            FROM product_images
            ORDER BY product_id, created_at ASC
        );
        
        RAISE NOTICE 'Столбец is_main успешно добавлен в таблицу product_images';
    ELSE
        RAISE NOTICE 'Столбец is_main уже существует в таблице product_images';
    END IF;
END $$;

-- Создаем индекс для оптимизации запросов по главной фотографии
CREATE INDEX IF NOT EXISTS idx_product_images_is_main ON product_images(is_main);

-- Создаем уникальный индекс для обеспечения единственности главной фотографии на товар
-- (это будет проверяться на уровне приложения)
CREATE INDEX IF NOT EXISTS idx_product_images_product_main ON product_images(product_id, is_main);

-- Проверяем результат
SELECT 
    table_name,
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'product_images' 
AND column_name = 'is_main';
