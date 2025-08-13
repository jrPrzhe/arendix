-- Миграция: Добавление полей соглашений в таблицу заказов
-- Дата: 2024-01-XX
-- Описание: Добавляет поля для отслеживания согласий клиента и продавца

-- Добавляем новые поля в таблицу bookings
ALTER TABLE bookings 
ADD COLUMN IF NOT EXISTS client_agreement_accepted BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS client_agreement_accepted_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS seller_agreement_accepted BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS seller_agreement_accepted_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS agreement_version VARCHAR(20) DEFAULT '1.0',
ADD COLUMN IF NOT EXISTS agreement_terms TEXT;

-- Добавляем комментарии к новым полям
COMMENT ON COLUMN bookings.client_agreement_accepted IS 'Флаг принятия соглашения клиентом';
COMMENT ON COLUMN bookings.client_agreement_accepted_at IS 'Время принятия соглашения клиентом';
COMMENT ON COLUMN bookings.seller_agreement_accepted IS 'Флаг принятия соглашения продавцом';
COMMENT ON COLUMN bookings.seller_agreement_accepted_at IS 'Время принятия соглашения продавцом';
COMMENT ON COLUMN bookings.agreement_version IS 'Версия соглашения';
COMMENT ON COLUMN bookings.agreement_terms IS 'Условия соглашения (JSON)';

-- Создаем индекс для быстрого поиска по статусу соглашений
CREATE INDEX IF NOT EXISTS idx_bookings_agreements ON bookings(client_agreement_accepted, seller_agreement_accepted);

-- Обновляем существующие записи (если есть)
UPDATE bookings 
SET 
    client_agreement_accepted = FALSE,
    seller_agreement_accepted = FALSE,
    agreement_version = '1.0'
WHERE client_agreement_accepted IS NULL;

-- Создаем функцию для проверки готовности соглашения
CREATE OR REPLACE FUNCTION check_agreement_ready(booking_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM bookings 
        WHERE id = booking_id 
        AND client_agreement_accepted = TRUE 
        AND seller_agreement_accepted = TRUE
    );
END;
$$ LANGUAGE plpgsql;

-- Создаем функцию для получения статуса соглашений
CREATE OR REPLACE FUNCTION get_agreement_status(booking_id UUID)
RETURNS TABLE(
    client_accepted BOOLEAN,
    client_accepted_at TIMESTAMP WITH TIME ZONE,
    seller_accepted BOOLEAN,
    seller_accepted_at TIMESTAMP WITH TIME ZONE,
    is_ready BOOLEAN,
    agreement_version VARCHAR(20)
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        b.client_agreement_accepted,
        b.client_agreement_accepted_at,
        b.seller_agreement_accepted,
        b.seller_agreement_accepted_at,
        (b.client_agreement_accepted AND b.seller_agreement_accepted) as is_ready,
        b.agreement_version
    FROM bookings b
    WHERE b.id = booking_id;
END;
$$ LANGUAGE plpgsql;

-- Создаем триггер для автоматического обновления updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_bookings_updated_at 
    BEFORE UPDATE ON bookings 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();
