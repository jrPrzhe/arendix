-- Миграция для исправления функции update_product_available_quantity
-- Проблема: при переходе статуса с 'confirmed' на 'in_progress' 
-- триггер пытался вернуть количество в available_quantity, что нарушало ограничение

-- Обновляем функцию для правильной обработки статусов
CREATE OR REPLACE FUNCTION update_product_available_quantity()
RETURNS TRIGGER AS $$
BEGIN
    -- Обновляем доступное количество товара при изменении статуса бронирования
    IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
        -- Если статус подтвержден или в процессе, уменьшаем доступное количество
        IF NEW.status IN ('confirmed', 'in_progress') THEN
            -- Проверяем, не было ли уже забронировано это количество
            IF TG_OP = 'INSERT' OR (TG_OP = 'UPDATE' AND OLD.status NOT IN ('confirmed', 'in_progress')) THEN
                UPDATE products 
                SET available_quantity = available_quantity - NEW.quantity
                WHERE id = NEW.product_id;
            END IF;
        END IF;
        
        -- Если статус был подтвержден или в процессе, а теперь изменился на другой, возвращаем количество
        IF TG_OP = 'UPDATE' AND OLD.status IN ('confirmed', 'in_progress') AND NEW.status NOT IN ('confirmed', 'in_progress') THEN
            UPDATE products 
            SET available_quantity = available_quantity + OLD.quantity
            WHERE id = NEW.product_id;
        END IF;
    END IF;
    
    -- При удалении бронирования возвращаем количество только если статус был активным
    IF TG_OP = 'DELETE' AND OLD.status IN ('confirmed', 'in_progress') THEN
        UPDATE products 
        SET available_quantity = available_quantity + OLD.quantity
        WHERE id = OLD.product_id;
    END IF;
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Проверяем, что функция обновлена
SELECT pg_get_functiondef(oid) FROM pg_proc WHERE proname = 'update_product_available_quantity';
