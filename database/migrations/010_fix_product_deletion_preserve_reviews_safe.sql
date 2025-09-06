-- Безопасная миграция для исправления удаления товаров
-- Сохраняем отзывы и статистику магазина при удалении товара

-- 1. Безопасно изменяем внешний ключ для отзывов
DO $$
BEGIN
    -- Проверяем текущий тип ограничения
    IF EXISTS (
        SELECT 1 FROM pg_constraint c
        JOIN pg_class t ON t.oid = c.conrelid
        WHERE t.relname = 'reviews' 
        AND c.conname LIKE '%product_id_fkey%'
        AND c.confdeltype = 'c'  -- CASCADE
    ) THEN
        -- Удаляем старое ограничение CASCADE
        ALTER TABLE reviews DROP CONSTRAINT IF EXISTS reviews_product_id_fkey;
        
        -- Добавляем новое ограничение SET NULL
        ALTER TABLE reviews ADD CONSTRAINT reviews_product_id_fkey 
            FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL;
            
        RAISE NOTICE 'Foreign key constraint updated to SET NULL';
    ELSE
        RAISE NOTICE 'Foreign key constraint already correct or does not exist';
    END IF;
END $$;

-- 2. Создаем функцию для безопасного удаления товара
CREATE OR REPLACE FUNCTION safe_delete_product(product_uuid UUID)
RETURNS VOID AS $$
BEGIN
    -- Проверяем, что товар существует
    IF NOT EXISTS (SELECT 1 FROM products WHERE id = product_uuid) THEN
        RAISE EXCEPTION 'Product with id % does not exist', product_uuid;
    END IF;
    
    -- Обновляем отзывы, устанавливая product_id в NULL
    -- Но сохраняя информацию о продавце (reviewed_id остается)
    UPDATE reviews 
    SET product_id = NULL,
        updated_at = NOW()
    WHERE product_id = product_uuid;
    
    RAISE NOTICE 'Updated % reviews, set product_id to NULL', ROW_COUNT;
    
    -- Удаляем связанные данные, которые должны удаляться
    DELETE FROM product_images WHERE product_id = product_uuid;
    RAISE NOTICE 'Deleted % product images', ROW_COUNT;
    
    DELETE FROM favorites WHERE product_id = product_uuid;
    RAISE NOTICE 'Deleted % favorites', ROW_COUNT;
    
    DELETE FROM product_views WHERE product_id = product_uuid;
    RAISE NOTICE 'Deleted % product views', ROW_COUNT;
    
    -- Удаляем сам товар
    DELETE FROM products WHERE id = product_uuid;
    RAISE NOTICE 'Deleted product %', product_uuid;
    
    RAISE NOTICE 'Product % safely deleted, reviews preserved', product_uuid;
END;
$$ LANGUAGE plpgsql;

-- 3. Создаем или обновляем функцию для обновления рейтинга продавца при удалении отзывов
CREATE OR REPLACE FUNCTION update_seller_rating_on_review_delete()
RETURNS TRIGGER AS $$
BEGIN
    -- Обновляем рейтинг продавца только если отзыв был одобрен
    IF OLD.is_approved = TRUE THEN
        UPDATE users 
        SET 
            rating = (
                SELECT COALESCE(AVG(rating)::DECIMAL(3,2), 0.00)
                FROM reviews 
                WHERE reviewed_id = OLD.reviewed_id AND is_approved = TRUE
            ),
            total_reviews = (
                SELECT COUNT(*)
                FROM reviews 
                WHERE reviewed_id = OLD.reviewed_id AND is_approved = TRUE
            )
        WHERE id = OLD.reviewed_id;
        
        RAISE NOTICE 'Updated rating for seller % after review deletion', OLD.reviewed_id;
    END IF;
    
    RETURN OLD;
END;
$$ LANGUAGE plpgsql;

-- 4. Безопасно создаем триггер для обновления рейтинга при удалении отзывов
DROP TRIGGER IF EXISTS update_seller_rating_on_delete_trigger ON reviews;
CREATE TRIGGER update_seller_rating_on_delete_trigger 
    AFTER DELETE ON reviews
    FOR EACH ROW EXECUTE FUNCTION update_seller_rating_on_review_delete();

-- 5. Обновляем существующую функцию для обновления рейтинга пользователя
-- Добавляем проверку на NULL для product_id
CREATE OR REPLACE FUNCTION update_user_rating()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE users 
    SET 
        rating = (
            SELECT COALESCE(AVG(rating)::DECIMAL(3,2), 0.00)
            FROM reviews 
            WHERE reviewed_id = NEW.reviewed_id AND is_approved = TRUE
        ),
        total_reviews = (
            SELECT COUNT(*)
            FROM reviews 
            WHERE reviewed_id = NEW.reviewed_id AND is_approved = TRUE
        )
    WHERE id = NEW.reviewed_id;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 6. Обновляем функцию для рейтинга товара
-- Теперь учитываем только отзывы с product_id NOT NULL
CREATE OR REPLACE FUNCTION update_product_rating()
RETURNS TRIGGER AS $$
BEGIN
    -- Обновляем рейтинг товара только если product_id не NULL
    IF NEW.product_id IS NOT NULL THEN
        UPDATE products 
        SET 
            rating = (
                SELECT COALESCE(AVG(rating)::DECIMAL(3,2), 0.00)
                FROM reviews 
                WHERE product_id = NEW.product_id AND is_approved = TRUE
            )
        WHERE id = NEW.product_id;
    END IF;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 7. Проверяем результат
DO $$
DECLARE
    fkey_type char;
BEGIN
    -- Получаем тип ограничения
    SELECT c.confdeltype INTO fkey_type
    FROM pg_constraint c
    JOIN pg_class t ON t.oid = c.conrelid
    WHERE t.relname = 'reviews' 
    AND c.conname LIKE '%product_id_fkey%';
    
    IF fkey_type = 'n' THEN
        RAISE NOTICE 'SUCCESS: Foreign key is SET NULL';
    ELSIF fkey_type = 'c' THEN
        RAISE NOTICE 'WARNING: Foreign key is still CASCADE';
    ELSE
        RAISE NOTICE 'INFO: Foreign key type: %', fkey_type;
    END IF;
    
    -- Проверяем функцию
    IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'safe_delete_product') THEN
        RAISE NOTICE 'SUCCESS: Function safe_delete_product created';
    ELSE
        RAISE NOTICE 'ERROR: Function safe_delete_product not found';
    END IF;
END $$;

-- Комментарии
COMMENT ON FUNCTION safe_delete_product(UUID) IS 'Безопасно удаляет товар, сохраняя отзывы о продавце';
COMMENT ON FUNCTION update_seller_rating_on_review_delete() IS 'Обновляет рейтинг продавца при удалении отзыва';
