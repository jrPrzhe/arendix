-- Обновление таблицы notifications согласно ТЗ

-- Добавляем недостающие поля
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS color_hex VARCHAR(7) DEFAULT '#3b82f6';
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}';

-- Обновляем существующие поля если они отличаются от требований
ALTER TABLE notifications ALTER COLUMN type TYPE VARCHAR(50);

-- Добавляем комментарии для ясности
COMMENT ON TABLE notifications IS 'Таблица уведомлений пользователей';
COMMENT ON COLUMN notifications.id IS 'Уникальный ID уведомления';
COMMENT ON COLUMN notifications.user_id IS 'ID пользователя, которому отправлено уведомление';
COMMENT ON COLUMN notifications.booking_id IS 'ID связанного бронирования';
COMMENT ON COLUMN notifications.type IS 'Тип уведомления (статус бронирования)';
COMMENT ON COLUMN notifications.title IS 'Заголовок уведомления';
COMMENT ON COLUMN notifications.message IS 'Текст уведомления';
COMMENT ON COLUMN notifications.color_hex IS 'Цвет индикатора статуса в hex формате';
COMMENT ON COLUMN notifications.metadata IS 'Дополнительные данные в JSON формате';
COMMENT ON COLUMN notifications.is_read IS 'Флаг прочитанного уведомления';
COMMENT ON COLUMN notifications.read_at IS 'Время прочтения уведомления';
COMMENT ON COLUMN notifications.created_at IS 'Время создания уведомления';

-- Создаем дополнительные индексы для оптимизации
CREATE INDEX IF NOT EXISTS idx_notifications_booking_id ON notifications(booking_id);
CREATE INDEX IF NOT EXISTS idx_notifications_type_user ON notifications(type, user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_created_desc ON notifications(created_at DESC);

-- Добавляем ограничения целостности
ALTER TABLE notifications ADD CONSTRAINT chk_color_hex_format 
  CHECK (color_hex ~ '^#[0-9A-Fa-f]{6}$');