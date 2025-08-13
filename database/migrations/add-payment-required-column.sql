-- Добавление поля payment_required к таблице bookings
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS payment_required BOOLEAN DEFAULT false;

-- Обновление существующих записей
UPDATE bookings SET payment_required = false WHERE payment_required IS NULL;
