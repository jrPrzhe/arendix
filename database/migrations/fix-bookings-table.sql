-- Исправление таблицы bookings
-- Добавляем недостающий столбец status

-- Проверяем, существует ли столбец status
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'bookings' 
        AND column_name = 'status'
    ) THEN
        -- Добавляем столбец status
        ALTER TABLE bookings ADD COLUMN status booking_status DEFAULT 'draft';
        RAISE NOTICE 'Столбец status добавлен в таблицу bookings';
    ELSE
        RAISE NOTICE 'Столбец status уже существует';
    END IF;
END $$;

-- Проверяем и добавляем другие недостающие столбцы
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS confirmed_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS pickup_notes TEXT;

-- Обновляем существующие записи, если они есть
UPDATE bookings SET status = 'draft' WHERE status IS NULL;

-- Проверяем результат
SELECT 
    column_name, 
    data_type, 
    is_nullable, 
    column_default
FROM information_schema.columns 
WHERE table_name = 'bookings' 
AND column_name IN ('status', 'updated_at', 'confirmed_at', 'pickup_notes')
ORDER BY column_name; 