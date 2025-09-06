-- Миграция для добавления уведомления о новом заказе для продавца
-- Добавляем правильный тип действия для уведомления продавца о новом заказе

INSERT INTO notification_templates (name, description, user_type, action_type, process_order, email_template, system_notification_template, telegram_template) VALUES
('Новый заказ для продавца', 'Уведомление продавца о новом заказе', 'seller', 'new_booking_for_seller', 2,
'Здравствуйте, {seller_name}! Получен новый заказ #{booking_id} от клиента {client_name}.

📦 Товар: {product_name}
📅 Даты: {start_date} - {end_date}
💰 Сумма: {amount} ₽

Ожидайте подтверждения от клиента.',
'Получен новый заказ #{booking_id} от клиента {client_name}. Товар: {product_name}, сумма: {amount} ₽',
'🆕 Новый заказ!

📦 Товар: {product_name}
👤 Клиент: {client_name}
📅 Даты: {start_date} - {end_date}
💰 Сумма: {amount} ₽

Посмотреть заказ')
ON CONFLICT (user_type, action_type) DO UPDATE SET
    email_template = EXCLUDED.email_template,
    system_notification_template = EXCLUDED.system_notification_template,
    telegram_template = EXCLUDED.telegram_template,
    updated_at = NOW();

-- Обновляем порядок процессов
UPDATE notification_templates SET process_order = 3 WHERE action_type = 'contract_signed_by_client';
UPDATE notification_templates SET process_order = 4 WHERE action_type = 'contract_signed_by_seller';
UPDATE notification_templates SET process_order = 5 WHERE action_type = 'booking_confirmed';
UPDATE notification_templates SET process_order = 6 WHERE action_type = 'booking_confirmed_client';
UPDATE notification_templates SET process_order = 7 WHERE action_type = 'item_transferred';
UPDATE notification_templates SET process_order = 8 WHERE action_type = 'item_returned';
UPDATE notification_templates SET process_order = 9 WHERE action_type = 'rental_completed';
UPDATE notification_templates SET process_order = 10 WHERE action_type = 'payment_received';
UPDATE notification_templates SET process_order = 11 WHERE action_type = 'payment_refunded';
UPDATE notification_templates SET process_order = 12 WHERE action_type = 'dispute_opened';
UPDATE notification_templates SET process_order = 13 WHERE action_type = 'dispute_resolved';
UPDATE notification_templates SET process_order = 14 WHERE action_type = 'review_submitted';
UPDATE notification_templates SET process_order = 15 WHERE action_type = 'review_approved';
UPDATE notification_templates SET process_order = 16 WHERE action_type = 'support_ticket_created';
UPDATE notification_templates SET process_order = 17 WHERE action_type = 'support_ticket_resolved';

-- Логируем успешное применение миграции
DO $$
BEGIN
    RAISE NOTICE '✅ Миграция 038_add_new_booking_notification успешно применена';
    RAISE NOTICE '📋 Добавлен новый тип уведомления: new_booking_for_seller';
    RAISE NOTICE '🔄 Обновлен порядок процессов уведомлений';
END $$;
