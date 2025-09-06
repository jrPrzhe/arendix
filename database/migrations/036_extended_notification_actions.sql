-- Миграция для добавления дополнительных типов действий в систему уведомлений
-- Расширяем список отслеживаемых бизнес-процессов

-- Добавляем новые шаблоны для дополнительных бизнес-процессов
INSERT INTO notification_templates (name, description, user_type, action_type, process_order, email_template, system_notification_template, telegram_template) VALUES

-- 9. Получение оплаты
('Получение оплаты', 'Уведомление о получении оплаты за аренду', 'seller', 'payment_received', 9,
'Здравствуйте, {seller_name}! Получена оплата за бронирование #{booking_id} от клиента {client_name}. Сумма: {amount} руб.',
'Получена оплата за бронирование #{booking_id}. Сумма: {amount} руб.',
'💰 Получена оплата за бронирование #{booking_id}!\n\nКлиент: {client_name}\nСумма: {amount} руб.'),

-- 10. Возврат оплаты
('Возврат оплаты', 'Уведомление о возврате оплаты клиенту', 'client', 'payment_refunded', 10,
'Здравствуйте, {client_name}! По бронированию #{booking_id} произведен возврат оплаты в размере {amount} руб. Деньги поступят на ваш счет в течение 3-5 рабочих дней.',
'По бронированию #{booking_id} произведен возврат оплаты {amount} руб.',
'💸 Возврат оплаты по бронированию #{booking_id}!\n\nСумма: {amount} руб.\nПоступит в течение 3-5 дней.'),

-- 11. Открытие спора
('Открытие спора', 'Уведомление об открытии спора по аренде', 'admin', 'dispute_opened', 11,
'Здравствуйте! Открыт спор по бронированию #{booking_id} между клиентом {client_name} и продавцом {seller_name}. Причина: {dispute_reason}. Требуется ваше вмешательство.',
'Открыт спор по бронированию #{booking_id}. Требуется вмешательство администратора.',
'⚠️ Открыт спор по бронированию #{booking_id}!\n\nКлиент: {client_name}\nПродавец: {seller_name}\nПричина: {dispute_reason}'),

-- 12. Разрешение спора
('Разрешение спора', 'Уведомление о разрешении спора', 'admin', 'dispute_resolved', 12,
'Спор по бронированию #{booking_id} успешно разрешен. Решение: {resolution}. Принято администратором {admin_name}.',
'Спор по бронированию #{booking_id} разрешен.',
'✅ Спор по бронированию #{booking_id} разрешен!\n\nРешение: {resolution}\nАдминистратор: {admin_name}'),

-- 13. Отправка отзыва
('Отправка отзыва', 'Уведомление о новом отзыве', 'admin', 'review_submitted', 13,
'Получен новый отзыв от {client_name} по товару {product_name}. Рейтинг: {rating}/5. Текст: {review_text}',
'Новый отзыв от {client_name} по товару {product_name}.',
'⭐ Новый отзыв от {client_name}!\n\nТовар: {product_name}\nРейтинг: {rating}/5\n{review_text}'),

-- 14. Одобрение отзыва
('Одобрение отзыва', 'Уведомление об одобрении отзыва', 'client', 'review_approved', 14,
'Здравствуйте, {client_name}! Ваш отзыв по товару {product_name} одобрен и опубликован на сайте. Спасибо за обратную связь!',
'Ваш отзыв по товару {product_name} одобрен и опубликован.',
'✅ Ваш отзыв по товару {product_name} одобрен!\n\nСпасибо за обратную связь! 🙏'),

-- 15. Создание тикета поддержки
('Создание тикета поддержки', 'Уведомление о новом тикете поддержки', 'admin', 'support_ticket_created', 15,
'Создан новый тикет поддержки #{ticket_id} от пользователя {user_name}. Тема: {ticket_subject}. Приоритет: {priority}.',
'Новый тикет поддержки #{ticket_id} от {user_name}.',
'🎫 Новый тикет поддержки #{ticket_id}!\n\nОт: {user_name}\nТема: {ticket_subject}\nПриоритет: {priority}'),

-- 16. Решение тикета поддержки
('Решение тикета поддержки', 'Уведомление о решении тикета', 'client', 'support_ticket_resolved', 16,
'Здравствуйте, {client_name}! Ваш тикет поддержки #{ticket_id} по теме "{ticket_subject}" решен. Решение: {resolution}. Если у вас есть дополнительные вопросы, создайте новый тикет.',
'Тикет поддержки #{ticket_id} решен: {resolution}.',
'🔧 Тикет поддержки #{ticket_id} решен!\n\nТема: {ticket_subject}\nРешение: {resolution}')

ON CONFLICT (user_type, action_type) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    email_template = EXCLUDED.email_template,
    system_notification_template = EXCLUDED.system_notification_template,
    telegram_template = EXCLUDED.telegram_template,
    updated_at = NOW();

-- Добавляем комментарии к новым типам действий
COMMENT ON COLUMN notification_templates.action_type IS 'Тип действия в бизнес-процессе (расширенный список отслеживаемых событий)';

-- Обновляем существующие комментарии
COMMENT ON TABLE notification_templates IS 'Шаблоны уведомлений для унифицированного администрирования рассылок (расширенная версия)';
