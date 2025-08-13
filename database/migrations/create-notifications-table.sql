-- Создание таблицы уведомлений
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    color_hex VARCHAR(7) DEFAULT '#3b82f6',
    metadata JSONB DEFAULT '{}',
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Индексы для уведомлений
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_booking_id ON notifications(booking_id);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON notifications(type);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_unread ON notifications(user_id, is_read) WHERE is_read = FALSE;
CREATE INDEX IF NOT EXISTS idx_notifications_type_user ON notifications(type, user_id);

-- Комментарии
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