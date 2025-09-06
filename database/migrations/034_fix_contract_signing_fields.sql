-- Миграция 034: Исправление полей подписи договора
-- Добавляем недостающие поля для корректной работы системы подписания договоров

-- Добавляем поля для отслеживания согласий с договором
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS client_agreement_accepted BOOLEAN DEFAULT FALSE;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS client_agreement_accepted_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS seller_agreement_accepted BOOLEAN DEFAULT FALSE;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS seller_agreement_accepted_at TIMESTAMP WITH TIME ZONE;

-- Добавляем поля для хранения данных договора
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS client_contract_data JSONB;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS seller_contract_data JSONB;

-- Добавляем поля для отслеживания жизненного цикла
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS item_transferred_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS item_returned_at TIMESTAMP WITH TIME ZONE;

-- Добавляем поля для типа договора и доставки
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS contract_type VARCHAR(50) DEFAULT 'pickup';
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS delivery_type VARCHAR(50) DEFAULT 'pickup';
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS delivery_address TEXT;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS delivery_cost DECIMAL(10,2) DEFAULT 0;

-- Добавляем поля для соглашений
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS agreement_terms TEXT;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS agreement_version VARCHAR(20) DEFAULT '1.0';

-- Создаем индексы для новых полей
CREATE INDEX IF NOT EXISTS idx_bookings_client_agreement ON bookings(client_agreement_accepted);
CREATE INDEX IF NOT EXISTS idx_bookings_seller_agreement ON bookings(seller_agreement_accepted);
CREATE INDEX IF NOT EXISTS idx_bookings_contract_type ON bookings(contract_type);
CREATE INDEX IF NOT EXISTS idx_bookings_delivery_type ON bookings(delivery_type);

-- Добавляем комментарии к новым полям
COMMENT ON COLUMN bookings.client_agreement_accepted IS 'Клиент согласился с условиями договора';
COMMENT ON COLUMN bookings.client_agreement_accepted_at IS 'Время согласия клиента с договором';
COMMENT ON COLUMN bookings.seller_agreement_accepted IS 'Продавец согласился с условиями договора';
COMMENT ON COLUMN bookings.seller_agreement_accepted_at IS 'Время согласия продавца с договором';
COMMENT ON COLUMN bookings.client_contract_data IS 'Данные договора от клиента (JSON)';
COMMENT ON COLUMN bookings.seller_contract_data IS 'Данные договора от продавца (JSON)';
COMMENT ON COLUMN bookings.contract_type IS 'Тип договора (pickup, delivery, etc.)';
COMMENT ON COLUMN bookings.delivery_type IS 'Тип доставки (pickup, delivery, etc.)';
COMMENT ON COLUMN bookings.delivery_address IS 'Адрес доставки';
COMMENT ON COLUMN bookings.delivery_cost IS 'Стоимость доставки';
COMMENT ON COLUMN bookings.item_transferred_at IS 'Время передачи товара клиенту';
COMMENT ON COLUMN bookings.item_returned_at IS 'Время возврата товара от клиента';

-- Проверяем результат
SELECT 
    column_name, 
    data_type, 
    is_nullable, 
    column_default
FROM information_schema.columns 
WHERE table_name = 'bookings' 
AND column_name IN (
    'client_agreement_accepted', 'client_agreement_accepted_at',
    'seller_agreement_accepted', 'seller_agreement_accepted_at',
    'client_contract_data', 'seller_contract_data',
    'contract_type', 'delivery_type', 'delivery_address', 'delivery_cost',
    'item_transferred_at', 'item_returned_at',
    'agreement_terms', 'agreement_version'
)
ORDER BY column_name;



