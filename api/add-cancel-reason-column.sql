-- Миграция для добавления столбца cancel_reason в таблицу bookings
-- Этот столбец необходим для хранения причины отмены бронирования

-- Добавляем столбец cancel_reason
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS cancel_reason TEXT;

-- Добавляем комментарий к столбцу
COMMENT ON COLUMN bookings.cancel_reason IS 'Причина отмены бронирования';

-- Проверяем, что столбец добавлен
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'bookings' AND column_name = 'cancel_reason';
