-- Добавление полей для хранения информации о чеках оплаты
-- Migration: 009_add_payment_receipt_fields.sql

-- Добавляем столбцы для чеков об оплате
ALTER TABLE bookings 
ADD COLUMN IF NOT EXISTS payment_receipt TEXT,
ADD COLUMN IF NOT EXISTS payment_receipt_url TEXT,
ADD COLUMN IF NOT EXISTS payment_uploaded_at TIMESTAMP;

-- Добавляем комментарии к столбцам
COMMENT ON COLUMN bookings.payment_receipt IS 'Название файла чека об оплате';
COMMENT ON COLUMN bookings.payment_receipt_url IS 'URL файла чека об оплате';
COMMENT ON COLUMN bookings.payment_uploaded_at IS 'Время загрузки чека об оплате';

-- Обновляем перечисление возможных статусов бронирования (если есть enum)
-- Примечание: в PostgreSQL можно добавить новое значение в enum
DO $$
BEGIN
    -- Проверяем, существует ли тип booking_status
    IF EXISTS (SELECT 1 FROM pg_type WHERE typname = 'booking_status') THEN
        -- Добавляем новое значение если его еще нет
        IF NOT EXISTS (SELECT 1 FROM pg_enum WHERE enumlabel = 'payment_pending' AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'booking_status')) THEN
            ALTER TYPE booking_status ADD VALUE 'payment_pending';
        END IF;
    END IF;
END $$;

-- Создаем индекс для быстрого поиска по статусу payment_pending
CREATE INDEX IF NOT EXISTS idx_bookings_payment_pending ON bookings(status) WHERE status = 'payment_pending';

-- Показываем результат
SELECT 'Migration 009_add_payment_receipt_fields.sql completed successfully' as result;
