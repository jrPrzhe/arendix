-- Миграция 033: Новый жизненный цикл бронирования с двухэтапной подписью договоров
-- Добавление новых полей для поддержки нового жизненного цикла

-- Создаем тип договора (если не существует)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'contract_type') THEN
        CREATE TYPE contract_type AS ENUM (
            'delivery',         -- Договор с доставкой
            'pickup'           -- Договор с самовывозом
        );
    END IF;
END $$;

-- Добавляем новые поля для жизненного цикла
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS contract_type contract_type DEFAULT 'pickup';
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS client_signed_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS seller_signed_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS client_contract_data JSONB;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS seller_contract_data JSONB;

-- Поля для отслеживания передачи/возврата товара  
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS item_transferred_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS item_returned_at TIMESTAMP WITH TIME ZONE;

-- Индексы для быстрого поиска
CREATE INDEX IF NOT EXISTS idx_bookings_contract_type ON bookings(contract_type);
CREATE INDEX IF NOT EXISTS idx_bookings_client_signed ON bookings(client_signed_at);
CREATE INDEX IF NOT EXISTS idx_bookings_seller_signed ON bookings(seller_signed_at);
CREATE INDEX IF NOT EXISTS idx_bookings_lifecycle_status ON bookings(status) WHERE status IN ('draft', 'pending', 'confirmed');

-- Обновляем уведомления с новыми типами
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS notification_stage VARCHAR(50);

-- Создаем таблицу типов уведомлений если её нет
CREATE TABLE IF NOT EXISTS notification_types (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Создаем типы уведомлений для нового жизненного цикла
INSERT INTO notification_types (name, description) VALUES 
    ('booking_draft_created', 'Создан черновик бронирования'),
    ('booking_client_signed', 'Клиент подписал договор'),
    ('booking_seller_signed', 'Продавец подписал договор'),
    ('booking_item_transferred', 'Товар передан в аренду'),
    ('booking_item_returned', 'Товар возвращён')
ON CONFLICT (name) DO NOTHING;

-- Функция для автоматического создания уведомлений при изменении статуса
CREATE OR REPLACE FUNCTION create_booking_lifecycle_notification()
RETURNS TRIGGER AS $$
BEGIN
    -- Уведомление при создании черновика
    IF NEW.status = 'draft' AND OLD.status IS NULL THEN
        INSERT INTO notifications (user_id, booking_id, type, title, message, notification_stage)
        VALUES (
            NEW.client_id,
            NEW.id,
            'booking_draft_created',
            'Незаконченное бронирование',
            'У вас есть незаконченное бронирование. Подпишите договор чтобы отправить его продавцу.',
            'client_draft'
        );
    END IF;

    -- Уведомление при переходе в pending (клиент подписал)
    IF NEW.status = 'pending' AND OLD.status = 'draft' THEN
        -- Клиенту
        INSERT INTO notifications (user_id, booking_id, type, title, message, notification_stage)
        VALUES (
            NEW.client_id,
            NEW.id,
            'booking_client_signed',
            'Бронирование отправлено продавцу',
            'Вы успешно подтвердили бронирование, мы отправили бронирование продавцу. Ожидайте его подтверждение.',
            'client_submitted'
        );
        
        -- Продавцу
        INSERT INTO notifications (user_id, booking_id, type, title, message, notification_stage)
        VALUES (
            NEW.seller_id,
            NEW.id,
            'booking_submitted',
            'Новый заказ',
            'У вас новый заказ. Просмотрите и подтвердите бронирование.',
            'seller_new_order'
        );
    END IF;

    -- Уведомление при подтверждении продавцом
    IF NEW.status = 'confirmed' AND OLD.status = 'pending' THEN
        -- Клиенту
        INSERT INTO notifications (user_id, booking_id, type, title, message, notification_stage)
        VALUES (
            NEW.client_id,
            NEW.id,
            'booking_confirmed',
            'Бронирование подтверждено',
            'Ваше бронирование подтверждено продавцом. Свяжитесь с ним для уточнения доставки.',
            'client_confirmed'
        );
        
        -- Продавцу
        INSERT INTO notifications (user_id, booking_id, type, title, message, notification_stage)
        VALUES (
            NEW.seller_id,
            NEW.id,
            'booking_seller_confirmed',
            'Заказ подтверждён',
            CASE 
                WHEN NEW.contract_type = 'delivery' THEN 'Заказ Вами подтверждён. Организуйте доставку декора.'
                ELSE 'Заказ Вами подтверждён. Дождитесь самовывоза.'
            END,
            'seller_confirmed'
        );
    END IF;

    -- Уведомление при переходе в аренду
    IF NEW.status = 'in_progress' AND OLD.status = 'confirmed' THEN
        -- Клиенту
        INSERT INTO notifications (user_id, booking_id, type, title, message, notification_stage)
        VALUES (
            NEW.client_id,
            NEW.id,
            'booking_in_progress',
            'Декор в аренде',
            'Увидели, что декор у Вас на руках. Приятного использования! Относитесь к декору бережно. Верните декор до указанной даты включительно. С Уважением Арендикс.',
            'client_in_progress'
        );
        
        -- Продавцу
        INSERT INTO notifications (user_id, booking_id, type, title, message, notification_stage)
        VALUES (
            NEW.seller_id,
            NEW.id,
            'booking_seller_progress',
            'Декор в аренде',
            'Декор в аренде.',
            'seller_in_progress'
        );
    END IF;

    -- Уведомление при завершении
    IF NEW.status = 'completed' AND OLD.status = 'in_progress' THEN
        -- Клиенту
        INSERT INTO notifications (user_id, booking_id, type, title, message, notification_stage)
        VALUES (
            NEW.client_id,
            NEW.id,
            'booking_completed',
            'Заказ завершён',
            'Заказ №' || NEW.id || ' завершён. Спасибо за использование площадки Арендикс. Если вы остались довольны или недовольны площадкой - дайте нам знать, оставьте отзыв.',
            'client_completed'
        );
        
        -- Продавцу
        INSERT INTO notifications (user_id, booking_id, type, title, message, notification_stage)
        VALUES (
            NEW.seller_id,
            NEW.id,
            'booking_seller_completed',
            'Заказ завершён',
            'Заказ №' || NEW.id || ' успешно завершён.',
            'seller_completed'
        );
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Создаем триггер
DROP TRIGGER IF EXISTS booking_lifecycle_notification_trigger ON bookings;
CREATE TRIGGER booking_lifecycle_notification_trigger
    AFTER INSERT OR UPDATE OF status ON bookings
    FOR EACH ROW
    EXECUTE FUNCTION create_booking_lifecycle_notification();

-- Комментарии к новым полям
COMMENT ON COLUMN bookings.contract_type IS 'Тип договора: delivery (доставка) или pickup (самовывоз)';
COMMENT ON COLUMN bookings.client_signed_at IS 'Время подписания договора клиентом';
COMMENT ON COLUMN bookings.seller_signed_at IS 'Время подписания договора продавцом';
COMMENT ON COLUMN bookings.client_contract_data IS 'Данные договора от клиента в JSON формате';
COMMENT ON COLUMN bookings.seller_contract_data IS 'Данные договора от продавца в JSON формате';
COMMENT ON COLUMN bookings.item_transferred_at IS 'Время передачи товара в аренду';
COMMENT ON COLUMN bookings.item_returned_at IS 'Время возврата товара';

-- Обновляем существующие бронирования (если есть)
UPDATE bookings SET 
    contract_type = CASE 
        WHEN delivery_type = 'delivery' THEN 'delivery'::contract_type
        ELSE 'pickup'::contract_type
    END
WHERE contract_type IS NULL;

-- Миграция завершена успешно
