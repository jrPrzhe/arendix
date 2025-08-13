-- Создание таблицы для логирования чатов
CREATE TABLE IF NOT EXISTS chat_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    action VARCHAR(50) NOT NULL, -- 'message_sent', 'message_read', 'chat_opened', 'chat_closed'
    message_id UUID REFERENCES messages(id) ON DELETE CASCADE,
    message_text TEXT,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Индексы для быстрого поиска
CREATE INDEX IF NOT EXISTS idx_chat_logs_booking_id ON chat_logs(booking_id);
CREATE INDEX IF NOT EXISTS idx_chat_logs_user_id ON chat_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_logs_action ON chat_logs(action);
CREATE INDEX IF NOT EXISTS idx_chat_logs_created_at ON chat_logs(created_at);

-- Комментарии к таблице
COMMENT ON TABLE chat_logs IS 'Логирование действий в чатах';
COMMENT ON COLUMN chat_logs.action IS 'Тип действия: message_sent, message_read, chat_opened, chat_closed';
COMMENT ON COLUMN chat_logs.metadata IS 'Дополнительные данные в формате JSON'; 