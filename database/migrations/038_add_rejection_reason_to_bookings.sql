-- Миграция 038: Добавление поля rejection_reason в таблицу bookings
-- Дата: 2025-08-21

-- Добавляем поле rejection_reason для хранения причины отклонения бронирования
ALTER TABLE bookings 
ADD COLUMN IF NOT EXISTS rejection_reason TEXT;

-- Добавляем поле cancel_reason для хранения причины отмены бронирования
ALTER TABLE bookings 
ADD COLUMN IF NOT EXISTS cancel_reason TEXT;

-- Добавляем комментарии к полям
COMMENT ON COLUMN bookings.rejection_reason IS 'Причина отклонения бронирования продавцом';
COMMENT ON COLUMN bookings.cancel_reason IS 'Причина отмены бронирования';
