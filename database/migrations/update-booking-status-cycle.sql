-- Обновление статусов бронирования согласно жизненному циклу
-- Сначала удаляем старые значения
ALTER TYPE booking_status RENAME TO booking_status_old;

-- Создаем новый тип с правильными статусами
CREATE TYPE booking_status AS ENUM (
    'draft',           -- Черновик
    'pending',         -- Ожидает подтверждения
    'rejected',        -- Отклонён
    'confirmed',       -- Подтверждён
    'paid',           -- Оплачен
    'ready',          -- Готов к передаче
    'in_progress',    -- В аренде
    'completed',      -- Завершён
    'cancelled',      -- Отменён
    'chat_only'       -- Только для чата
);

-- Обновляем таблицу bookings
ALTER TABLE bookings 
    ALTER COLUMN status TYPE booking_status 
    USING status::text::booking_status;

-- Удаляем старый тип
DROP TYPE booking_status_old;

-- Комментарий к новому типу
COMMENT ON TYPE booking_status IS 'Жизненный цикл бронирования: draft, pending, rejected, confirmed, paid, ready, in_progress, completed, cancelled, chat_only';

-- Добавляем новые поля для отслеживания жизненного цикла
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS payment_status VARCHAR(20) DEFAULT 'pending';
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS payment_method VARCHAR(50);
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS payment_transaction_id VARCHAR(255);
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS payment_date TIMESTAMP WITH TIME ZONE;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS pickup_confirmed_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS return_confirmed_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS cancellation_reason TEXT;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS cancelled_by UUID REFERENCES users(id);
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS cancelled_at TIMESTAMP WITH TIME ZONE;

-- Индексы для новых полей
CREATE INDEX IF NOT EXISTS idx_bookings_payment_status ON bookings(payment_status);
CREATE INDEX IF NOT EXISTS idx_bookings_payment_date ON bookings(payment_date);
CREATE INDEX IF NOT EXISTS idx_bookings_cancelled_at ON bookings(cancelled_at); 