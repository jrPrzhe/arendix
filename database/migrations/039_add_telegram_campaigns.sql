-- Миграция 039: Добавление системы Telegram рассылок
-- Создает таблицы для управления кампаниями рассылки через Telegram

-- Таблица для Telegram кампаний
CREATE TABLE IF NOT EXISTS telegram_campaigns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    message_text TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'active', 'completed', 'cancelled')),
    
    -- Настройки рассылки
    target_type VARCHAR(20) NOT NULL CHECK (target_type IN ('all_sellers', 'by_category', 'specific_sellers')),
    target_categories UUID[] DEFAULT '{}',
    target_sellers UUID[] DEFAULT '{}',
    
    -- Планирование
    scheduled_at TIMESTAMP WITH TIME ZONE,
    created_by UUID NOT NULL REFERENCES users(id),
    
    -- Метаданные
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE
);

-- Таблица для логов Telegram рассылок
CREATE TABLE IF NOT EXISTS telegram_campaign_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    campaign_id UUID NOT NULL REFERENCES telegram_campaigns(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    chat_id BIGINT NOT NULL,
    message_text TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'delivered', 'failed')),
    sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    delivered_at TIMESTAMP WITH TIME ZONE,
    error_message TEXT,
    
    CONSTRAINT telegram_campaign_logs_status_check 
    CHECK (status IN ('pending', 'sent', 'delivered', 'failed'))
);

-- Таблица для шаблонов Telegram сообщений
CREATE TABLE IF NOT EXISTS telegram_message_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    template_text TEXT NOT NULL,
    variables JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT TRUE,
    created_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Индексы для производительности
CREATE INDEX IF NOT EXISTS idx_telegram_campaigns_status ON telegram_campaigns(status);
CREATE INDEX IF NOT EXISTS idx_telegram_campaigns_created_by ON telegram_campaigns(created_by);
CREATE INDEX IF NOT EXISTS idx_telegram_campaigns_scheduled_at ON telegram_campaigns(scheduled_at);
CREATE INDEX IF NOT EXISTS idx_telegram_campaigns_target_type ON telegram_campaigns(target_type);

CREATE INDEX IF NOT EXISTS idx_telegram_campaign_logs_campaign_id ON telegram_campaign_logs(campaign_id);
CREATE INDEX IF NOT EXISTS idx_telegram_campaign_logs_user_id ON telegram_campaign_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_telegram_campaign_logs_status ON telegram_campaign_logs(status);
CREATE INDEX IF NOT EXISTS idx_telegram_campaign_logs_sent_at ON telegram_campaign_logs(sent_at);

CREATE INDEX IF NOT EXISTS idx_telegram_message_templates_created_by ON telegram_message_templates(created_by);
CREATE INDEX IF NOT EXISTS idx_telegram_message_templates_is_active ON telegram_message_templates(is_active);

-- Комментарии к таблицам
COMMENT ON TABLE telegram_campaigns IS 'Кампании рассылки через Telegram';
COMMENT ON TABLE telegram_campaign_logs IS 'Логи отправки сообщений по кампаниям';
COMMENT ON TABLE telegram_message_templates IS 'Шаблоны сообщений для Telegram рассылок';

COMMENT ON COLUMN telegram_campaigns.target_type IS 'Тип целевой аудитории: all_sellers, by_category, specific_sellers';
COMMENT ON COLUMN telegram_campaigns.target_categories IS 'Массив ID категорий для рассылки';
COMMENT ON COLUMN telegram_campaigns.target_sellers IS 'Массив ID конкретных продавцов для рассылки';
COMMENT ON COLUMN telegram_campaigns.status IS 'Статус кампании: draft, scheduled, active, completed, cancelled';
