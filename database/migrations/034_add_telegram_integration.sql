-- Миграция 034: Добавление интеграции с Telegram
-- Добавляет поля для Telegram-уведомлений и авторизации через Web App

-- Добавление полей для Telegram в таблицу users
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS telegram_chat_id BIGINT,
ADD COLUMN IF NOT EXISTS telegram_username VARCHAR(255),
ADD COLUMN IF NOT EXISTS tg_notifications_enabled BOOLEAN DEFAULT TRUE;

-- Создание таблицы для одноразовых кодов привязки Telegram
CREATE TABLE IF NOT EXISTS telegram_binding_codes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    code VARCHAR(6) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    used BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT telegram_binding_codes_code_check CHECK (code ~ '^[0-9]{6}$')
);

-- Создание таблицы для логов Telegram-уведомлений
CREATE TABLE IF NOT EXISTS telegram_notification_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    chat_id BIGINT NOT NULL,
    message_text TEXT NOT NULL,
    message_type VARCHAR(50) NOT NULL,
    sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    status VARCHAR(20) DEFAULT 'sent',
    error_message TEXT,
    
    CONSTRAINT telegram_notification_logs_status_check 
    CHECK (status IN ('sent', 'failed', 'delivered'))
);

-- Создание индексов (после создания всех таблиц и полей)
CREATE INDEX IF NOT EXISTS idx_users_telegram_chat_id ON users(telegram_chat_id);
CREATE INDEX IF NOT EXISTS idx_users_telegram_username ON users(telegram_username);
CREATE INDEX IF NOT EXISTS idx_telegram_binding_codes_user_id ON telegram_binding_codes(user_id);
CREATE INDEX IF NOT EXISTS idx_telegram_binding_codes_code ON telegram_binding_codes(code);
CREATE INDEX IF NOT EXISTS idx_telegram_binding_codes_expires_at ON telegram_binding_codes(expires_at);
CREATE INDEX IF NOT EXISTS idx_telegram_notification_logs_user_id ON telegram_notification_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_telegram_notification_logs_chat_id ON telegram_notification_logs(chat_id);
CREATE INDEX IF NOT EXISTS idx_telegram_notification_logs_sent_at ON telegram_notification_logs(sent_at);

-- Уникальный индекс для chat_id (один пользователь - один chat_id)
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_telegram_chat_id_unique 
ON users(telegram_chat_id) WHERE telegram_chat_id IS NOT NULL;

-- Комментарии к таблицам и полям
COMMENT ON TABLE telegram_binding_codes IS 'Одноразовые коды для привязки аккаунта к Telegram';
COMMENT ON TABLE telegram_notification_logs IS 'Логи отправки Telegram-уведомлений';
COMMENT ON COLUMN users.telegram_chat_id IS 'Уникальный идентификатор чата с Telegram-ботом';
COMMENT ON COLUMN users.telegram_username IS 'Username пользователя в Telegram';
COMMENT ON COLUMN users.tg_notifications_enabled IS 'Флаг разрешения отправки Telegram-уведомлений';
COMMENT ON COLUMN telegram_binding_codes.code IS '6-значный код для привязки аккаунта';
COMMENT ON COLUMN telegram_binding_codes.expires_at IS 'Время истечения срока действия кода';
COMMENT ON COLUMN telegram_binding_codes.used IS 'Флаг использования кода';
COMMENT ON COLUMN telegram_notification_logs.message_type IS 'Тип уведомления (new_order, status_change, message, system)';
COMMENT ON COLUMN telegram_notification_logs.status IS 'Статус доставки уведомления';
