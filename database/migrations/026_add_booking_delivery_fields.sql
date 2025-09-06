-- Добавление полей для двух процессов бронирования
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS delivery_type VARCHAR(20) DEFAULT 'pickup';
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS delivery_address TEXT;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS delivery_cost DECIMAL(10,2) DEFAULT 0;

-- Добавление комментариев
COMMENT ON COLUMN bookings.delivery_type IS 'Тип доставки: pickup (самовывоз), delivery (доставка)';
COMMENT ON COLUMN bookings.delivery_address IS 'Адрес доставки (заполняется только при delivery_type = delivery)';
COMMENT ON COLUMN bookings.delivery_cost IS 'Стоимость доставки';

-- Добавление ограничения на тип доставки
ALTER TABLE bookings ADD CONSTRAINT valid_delivery_type 
CHECK (delivery_type IN ('pickup', 'delivery'));

-- Создание индекса для быстрого поиска по типу доставки
CREATE INDEX IF NOT EXISTS idx_bookings_delivery_type ON bookings(delivery_type);

