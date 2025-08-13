-- Миграция для добавления управления количеством товара
-- Добавляем поле quantity в таблицу products
ALTER TABLE products ADD COLUMN IF NOT EXISTS quantity INTEGER DEFAULT 1;
ALTER TABLE products ADD COLUMN IF NOT EXISTS available_quantity INTEGER DEFAULT 1;

-- Добавляем поле quantity в таблицу bookings
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS quantity INTEGER DEFAULT 1;

-- Добавляем ограничения
ALTER TABLE products ADD CONSTRAINT products_quantity_check CHECK (quantity >= 0);
ALTER TABLE products ADD CONSTRAINT products_available_quantity_check CHECK (available_quantity >= 0);
ALTER TABLE products ADD CONSTRAINT products_available_quantity_limit CHECK (available_quantity <= quantity);
ALTER TABLE bookings ADD CONSTRAINT bookings_quantity_check CHECK (quantity > 0);

-- Создаем функцию для обновления доступного количества товара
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

-- Создаем триггер для автоматического обновления доступного количества
DROP TRIGGER IF EXISTS update_product_quantity_trigger ON bookings;
CREATE TRIGGER update_product_quantity_trigger
    AFTER INSERT OR UPDATE OR DELETE ON bookings
    FOR EACH ROW EXECUTE FUNCTION update_product_available_quantity();

-- Функция для проверки доступности товара на определенные даты
CREATE OR REPLACE FUNCTION check_product_availability(
    p_product_id UUID,
    p_start_date DATE,
    p_end_date DATE,
    p_quantity INTEGER DEFAULT 1
)
RETURNS TABLE(
    is_available BOOLEAN,
    available_quantity INTEGER,
    conflicting_bookings JSONB,
    message TEXT
) AS $$
DECLARE
    product_quantity INTEGER;
    product_available INTEGER;
    conflicting_count INTEGER;
    conflicting_data JSONB;
BEGIN
    -- Получаем общее количество товара
    SELECT quantity, available_quantity 
    INTO product_quantity, product_available
    FROM products 
    WHERE id = p_product_id;
    
    -- Проверяем конфликтующие бронирования
    SELECT COUNT(*), jsonb_agg(
        jsonb_build_object(
            'booking_id', b.id,
            'start_date', b.start_date,
            'end_date', b.end_date,
            'quantity', b.quantity,
            'status', b.status
        )
    )
    INTO conflicting_count, conflicting_data
    FROM bookings b
    WHERE b.product_id = p_product_id 
    AND b.status IN ('confirmed', 'in_progress')
    AND (
        (b.start_date <= p_end_date AND b.end_date >= p_start_date)
    );
    
    -- Проверяем доступность
    IF conflicting_count = 0 THEN
        -- Нет конфликтов, проверяем общее количество
        IF p_quantity <= product_available THEN
            RETURN QUERY SELECT 
                TRUE as is_available,
                product_available as available_quantity,
                conflicting_data as conflicting_bookings,
                'Товар доступен для бронирования' as message;
        ELSE
            RETURN QUERY SELECT 
                FALSE as is_available,
                product_available as available_quantity,
                conflicting_data as conflicting_bookings,
                'Недостаточно товара. Доступно: ' || product_available || ' единиц' as message;
        END IF;
    ELSE
        -- Есть конфликты, рассчитываем доступное количество
        DECLARE
            total_booked INTEGER := 0;
            booking_record RECORD;
        BEGIN
            FOR booking_record IN 
                SELECT quantity 
                FROM bookings 
                WHERE product_id = p_product_id 
                AND status IN ('confirmed', 'in_progress')
                AND (start_date <= p_end_date AND end_date >= p_start_date)
            LOOP
                total_booked := total_booked + booking_record.quantity;
            END LOOP;
            
            IF (product_quantity - total_booked) >= p_quantity THEN
                RETURN QUERY SELECT 
                    TRUE as is_available,
                    (product_quantity - total_booked) as available_quantity,
                    conflicting_data as conflicting_bookings,
                    'Товар доступен для бронирования' as message;
            ELSE
                RETURN QUERY SELECT 
                    FALSE as is_available,
                    (product_quantity - total_booked) as available_quantity,
                    conflicting_data as conflicting_bookings,
                    'Недостаточно товара на выбранные даты. Доступно: ' || (product_quantity - total_booked) || ' единиц' as message;
            END IF;
        END;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Функция для получения информации о доступности товара
CREATE OR REPLACE FUNCTION get_product_availability_info(
    p_product_id UUID,
    p_start_date DATE,
    p_end_date DATE
)
RETURNS TABLE(
    total_quantity INTEGER,
    available_quantity INTEGER,
    booked_quantity INTEGER,
    conflicting_periods JSONB,
    next_available_date DATE,
    message TEXT
) AS $$
DECLARE
    product_total INTEGER;
    product_available INTEGER;
    total_booked INTEGER;
    conflicting_data JSONB;
    next_date DATE;
BEGIN
    -- Получаем общее количество товара
    SELECT quantity, available_quantity 
    INTO product_total, product_available
    FROM products 
    WHERE id = p_product_id;
    
    -- Получаем забронированное количество на указанный период
    SELECT COALESCE(SUM(quantity), 0)
    INTO total_booked
    FROM bookings 
    WHERE product_id = p_product_id 
    AND status IN ('confirmed', 'in_progress')
    AND (start_date <= p_end_date AND end_date >= p_start_date);
    
    -- Получаем информацию о конфликтующих периодах
    SELECT jsonb_agg(
        jsonb_build_object(
            'start_date', start_date,
            'end_date', end_date,
            'quantity', quantity,
            'status', status
        )
    )
    INTO conflicting_data
    FROM bookings 
    WHERE product_id = p_product_id 
    AND status IN ('confirmed', 'in_progress')
    AND (start_date <= p_end_date AND end_date >= p_start_date);
    
    -- Находим следующую доступную дату
    SELECT MIN(end_date + INTERVAL '1 day')::DATE
    INTO next_date
    FROM bookings 
    WHERE product_id = p_product_id 
    AND status IN ('confirmed', 'in_progress')
    AND end_date >= p_start_date;
    
    -- Формируем сообщение
    DECLARE
        msg TEXT;
    BEGIN
        IF total_booked = 0 THEN
            msg := 'Товар полностью доступен на выбранные даты';
        ELSIF (product_total - total_booked) > 0 THEN
            msg := 'Частично доступен. Доступно: ' || (product_total - total_booked) || ' из ' || product_total || ' единиц';
        ELSE
            msg := 'Товар полностью забронирован на выбранные даты. Рекомендуется связаться с продавцом для уточнения деталей';
        END IF;
        
        RETURN QUERY SELECT 
            product_total as total_quantity,
            (product_total - total_booked) as available_quantity,
            total_booked as booked_quantity,
            conflicting_data as conflicting_periods,
            next_date as next_available_date,
            msg as message;
    END;
END;
$$ LANGUAGE plpgsql;

-- Обновляем существующие записи
UPDATE products SET available_quantity = quantity WHERE available_quantity IS NULL;
UPDATE bookings SET quantity = 1 WHERE quantity IS NULL;

-- Создаем индексы для оптимизации
CREATE INDEX IF NOT EXISTS idx_bookings_quantity ON bookings(quantity);
CREATE INDEX IF NOT EXISTS idx_products_quantity ON products(quantity, available_quantity); 