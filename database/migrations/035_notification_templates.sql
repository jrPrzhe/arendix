-- Миграция для создания таблицы шаблонов уведомлений
-- Создаем таблицу для унифицированного управления шаблонами уведомлений

-- Таблица шаблонов уведомлений
CREATE TABLE IF NOT EXISTS notification_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    
    -- Бизнес-процесс
    user_type VARCHAR(50) NOT NULL, -- 'client', 'seller', 'admin'
    action_type VARCHAR(100) NOT NULL, -- 'booking_created', 'contract_signed', etc.
    process_order INTEGER NOT NULL, -- Порядок в процессе
    
    -- Шаблоны для разных каналов
    email_template TEXT,
    system_notification_template TEXT,
    telegram_template TEXT,
    
    -- Настройки
    is_active BOOLEAN DEFAULT TRUE,
    email_enabled BOOLEAN DEFAULT TRUE,
    system_notification_enabled BOOLEAN DEFAULT TRUE,
    telegram_enabled BOOLEAN DEFAULT TRUE,
    
    -- Метаданные
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Ограничения
    CONSTRAINT unique_user_action UNIQUE(user_type, action_type)
);

-- Индексы для шаблонов
CREATE INDEX idx_notification_templates_user_type ON notification_templates(user_type);
CREATE INDEX idx_notification_templates_action_type ON notification_templates(action_type);
CREATE INDEX idx_notification_templates_process_order ON notification_templates(process_order);
CREATE INDEX idx_notification_templates_active ON notification_templates(is_active);

-- Комментарии к таблице
COMMENT ON TABLE notification_templates IS 'Шаблоны уведомлений для унифицированного администрирования рассылок';
COMMENT ON COLUMN notification_templates.user_type IS 'Тип пользователя (client, seller, admin)';
COMMENT ON COLUMN notification_templates.action_type IS 'Тип действия в бизнес-процессе';
COMMENT ON COLUMN notification_templates.process_order IS 'Порядок в бизнес-процессе';
COMMENT ON COLUMN notification_templates.email_template IS 'Шаблон для email рассылки';
COMMENT ON COLUMN notification_templates.system_notification_template IS 'Шаблон для системного уведомления';
COMMENT ON COLUMN notification_templates.telegram_template IS 'Шаблон для Telegram уведомления';

-- Вставляем базовые шаблоны для существующего бизнес-процесса
INSERT INTO notification_templates (name, description, user_type, action_type, process_order, email_template, system_notification_template, telegram_template) VALUES
-- 1. Покупатель - Бронирует
('Создание бронирования', 'Уведомление о создании нового бронирования', 'client', 'booking_created', 1,
'Здравствуйте, {client_name}! Ваше бронирование #{booking_id} успешно создано. Ожидайте подтверждения от продавца.',
'Создано новое бронирование #{booking_id}. Ожидайте подтверждения от продавца.',
'🎯 Создано новое бронирование #{booking_id}\n\nОжидайте подтверждения от продавца.'),

-- 2. Покупатель - Подписывает договор
('Подписание договора клиентом', 'Уведомление о подписании договора клиентом', 'client', 'contract_signed_by_client', 2,
'Здравствуйте, {client_name}! Вы успешно подписали договор по бронированию #{booking_id}. Бронирование отправлено продавцу на подтверждение.',
'Договор по бронированию #{booking_id} подписан. Ожидайте подтверждения от продавца.',
'✍️ Договор по бронированию #{booking_id} подписан!\n\nОжидайте подтверждения от продавца.'),

-- 3. Продавец - Подписывает договор
('Подписание договора продавцом', 'Уведомление о подписании договора продавцом', 'seller', 'contract_signed_by_seller', 3,
'Здравствуйте, {seller_name}! Новое бронирование #{booking_id} от клиента {client_name}. Пожалуйста, подпишите договор.',
'Новое бронирование #{booking_id} требует вашего внимания.',
'📋 Новое бронирование #{booking_id}\n\nКлиент: {client_name}\nТребует подписания договора.'),

-- 4. Продавец - Подтверждает бронирование
('Подтверждение бронирования', 'Уведомление о подтверждении бронирования продавцом', 'seller', 'booking_confirmed', 4,
'Здравствуйте, {seller_name}! Бронирование #{booking_id} подтверждено. Организуйте передачу товара клиенту.',
'Бронирование #{booking_id} подтверждено. Организуйте передачу товара.',
'✅ Бронирование #{booking_id} подтверждено!\n\nОрганизуйте передачу товара клиенту.'),

-- 5. Клиент - Получает подтверждение
('Подтверждение бронирования клиенту', 'Уведомление клиенту о подтверждении бронирования', 'client', 'booking_confirmed_client', 5,
'Здравствуйте, {client_name}! Ваше бронирование #{booking_id} подтверждено продавцом. Свяжитесь с ним для уточнения деталей передачи.',
'Бронирование #{booking_id} подтверждено продавцом. Свяжитесь с ним для уточнения деталей.',
'🎉 Бронирование #{booking_id} подтверждено!\n\nСвяжитесь с продавцом для уточнения деталей передачи.'),

-- 6. Передача товара
('Передача товара', 'Уведомление о передаче товара в аренду', 'client', 'item_transferred', 6,
'Здравствуйте, {client_name}! Товар по бронированию #{booking_id} передан в аренду. Приятного использования!',
'Товар по бронированию #{booking_id} передан в аренду.',
'📦 Товар по бронированию #{booking_id} передан!\n\nПриятного использования! 🎉'),

-- 7. Возврат товара
('Возврат товара', 'Уведомление о возврате товара', 'seller', 'item_returned', 7,
'Здравствуйте, {seller_name}! Товар по бронированию #{booking_id} возвращен клиентом. Проверьте состояние товара.',
'Товар по бронированию #{booking_id} возвращен. Проверьте состояние.',
'🔄 Товар по бронированию #{booking_id} возвращен!\n\nПроверьте состояние товара.'),

-- 8. Завершение аренды
('Завершение аренды', 'Уведомление о завершении периода аренды', 'client', 'rental_completed', 8,
'Здравствуйте, {client_name}! Период аренды по бронированию #{booking_id} завершен. Спасибо за использование наших услуг!',
'Период аренды по бронированию #{booking_id} завершен.',
'🏁 Период аренды #{booking_id} завершен!\n\nСпасибо за использование наших услуг! 🙏')

ON CONFLICT (user_type, action_type) DO UPDATE SET
    email_template = EXCLUDED.email_template,
    system_notification_template = EXCLUDED.system_notification_template,
    telegram_template = EXCLUDED.telegram_template,
    updated_at = NOW();

-- Создаем функцию для автоматического обновления времени изменения
CREATE OR REPLACE FUNCTION update_notification_templates_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Создаем триггер для автоматического обновления времени
CREATE TRIGGER notification_templates_updated_at_trigger
    BEFORE UPDATE ON notification_templates
    FOR EACH ROW
    EXECUTE FUNCTION update_notification_templates_updated_at();
