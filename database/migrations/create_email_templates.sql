-- Создание таблицы email-шаблонов
CREATE TABLE IF NOT EXISTS email_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    subject VARCHAR(500) NOT NULL,
    html_content TEXT NOT NULL,
    description TEXT,
    category VARCHAR(100) DEFAULT 'general',
    is_active BOOLEAN DEFAULT TRUE,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Создание таблицы рассылок
CREATE TABLE IF NOT EXISTS email_campaigns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    subject VARCHAR(500) NOT NULL,
    html_content TEXT NOT NULL,
    target_groups TEXT[] NOT NULL, -- ['clients', 'sellers'] или конкретные email адреса
    target_emails TEXT[], -- Для точечной рассылки
    status VARCHAR(50) DEFAULT 'draft', -- draft, scheduled, sending, completed, cancelled
    scheduled_at TIMESTAMP WITH TIME ZONE,
    sent_at TIMESTAMP WITH TIME ZONE,
    total_recipients INTEGER DEFAULT 0,
    sent_count INTEGER DEFAULT 0,
    failed_count INTEGER DEFAULT 0,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Создание таблицы логов рассылок
CREATE TABLE IF NOT EXISTS email_campaign_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    campaign_id UUID REFERENCES email_campaigns(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id),
    email VARCHAR(255) NOT NULL,
    status VARCHAR(50) NOT NULL, -- sent, failed, bounced
    sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    error_message TEXT,
    message_id VARCHAR(255) -- ID сообщения от SMTP сервера
);

-- Индексы для оптимизации
CREATE INDEX IF NOT EXISTS idx_email_templates_category ON email_templates(category);
CREATE INDEX IF NOT EXISTS idx_email_templates_active ON email_templates(is_active);
CREATE INDEX IF NOT EXISTS idx_email_campaigns_status ON email_campaigns(status);
CREATE INDEX IF NOT EXISTS idx_email_campaigns_scheduled ON email_campaigns(scheduled_at);
CREATE INDEX IF NOT EXISTS idx_email_campaign_logs_campaign ON email_campaign_logs(campaign_id);
CREATE INDEX IF NOT EXISTS idx_email_campaign_logs_user ON email_campaign_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_email_campaign_logs_status ON email_campaign_logs(status);

-- Комментарии к таблицам
COMMENT ON TABLE email_templates IS 'Шаблоны email-сообщений для рассылок';
COMMENT ON TABLE email_campaigns IS 'Кампании email-рассылок';
COMMENT ON TABLE email_campaign_logs IS 'Логи отправки email-сообщений';

-- Вставка базовых шаблонов
INSERT INTO email_templates (name, subject, html_content, description, category) VALUES
(
    'Приветствие новых клиентов',
    'Добро пожаловать в Arendix! 🎉',
    '<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Добро пожаловать в Arendix</title>
</head>
<body style="font-family: Arial, sans-serif; margin: 0; padding: 0; background-color: #f4f4f4;">
    <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
        <!-- Header -->
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; color: white;">
            <h1 style="margin: 0; font-size: 28px; font-weight: 300;">Arendix</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9; font-size: 16px;">Платформа аренды декоративных элементов</p>
        </div>
        
        <!-- Content -->
        <div style="padding: 40px 30px;">
            <h2 style="color: #2d3748; margin: 0 0 20px 0; font-size: 24px;">
                Добро пожаловать в Arendix! 🎉
            </h2>
            
            <p style="color: #4a5568; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                Здравствуйте, <strong>{{user_name}}</strong>!
            </p>
            
            <p style="color: #4a5568; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                Мы рады приветствовать вас на платформе аренды декоративных элементов Arendix! 
                Теперь у вас есть доступ к тысячам уникальных предметов для создания незабываемых событий.
            </p>
            
            <div style="background: #f7fafc; border-left: 4px solid #667eea; padding: 20px; border-radius: 0 8px 8px 0; margin: 20px 0;">
                <h3 style="margin: 0 0 15px 0; color: #2d3748; font-size: 18px;">Что вас ждет:</h3>
                <ul style="margin: 0; padding-left: 20px; color: #4a5568;">
                    <li>🎨 Широкий выбор декоративных элементов</li>
                    <li>💰 Выгодные цены на аренду</li>
                    <li>🔒 Безопасные сделки</li>
                    <li>📱 Удобное мобильное приложение</li>
                    <li>💬 Поддержка 24/7</li>
                </ul>
            </div>
            
            <div style="text-align: center; margin: 30px 0;">
                <a href="{{frontend_url}}" 
                   style="background: #667eea; color: white; padding: 15px 30px; 
                          text-decoration: none; border-radius: 8px; display: inline-block; 
                          font-size: 16px; font-weight: 600; transition: all 0.3s ease;">
                    Начать поиск
                </a>
            </div>
            
            <p style="color: #718096; font-size: 14px; line-height: 1.6; margin: 20px 0 0 0;">
                Если у вас есть вопросы, не стесняйтесь обращаться в нашу службу поддержки.
            </p>
        </div>
        
        <!-- Footer -->
        <div style="background: #f7fafc; padding: 30px; text-align: center; border-top: 1px solid #e2e8f0;">
            <p style="margin: 0; color: #718096; font-size: 12px;">
                © 2024 Arendix. Все права защищены.
            </p>
            <p style="margin: 5px 0 0 0; color: #a0aec0; font-size: 12px;">
                Отправлено с {{email_from}}
            </p>
        </div>
    </div>
</body>
</html>',
    'Шаблон приветственного письма для новых клиентов',
    'welcome'
),
(
    'Новости и акции',
    'Новости и специальные предложения от Arendix! 🎁',
    '<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Новости и акции Arendix</title>
</head>
<body style="font-family: Arial, sans-serif; margin: 0; padding: 0; background-color: #f4f4f4;">
    <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
        <!-- Header -->
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; color: white;">
            <h1 style="margin: 0; font-size: 28px; font-weight: 300;">Arendix</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9; font-size: 16px;">Новости и акции</p>
        </div>
        
        <!-- Content -->
        <div style="padding: 40px 30px;">
            <h2 style="color: #2d3748; margin: 0 0 20px 0; font-size: 24px;">
                {{campaign_title}}
            </h2>
            
            <p style="color: #4a5568; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                Здравствуйте, <strong>{{user_name}}</strong>!
            </p>
            
            <div style="background: #f7fafc; border-left: 4px solid #f6ad55; padding: 20px; border-radius: 0 8px 8px 0; margin: 20px 0;">
                <p style="margin: 0; color: #2d3748; font-size: 16px; line-height: 1.6;">
                    {{campaign_content}}
                </p>
            </div>
            
            {{#if call_to_action}}
            <div style="text-align: center; margin: 30px 0;">
                <a href="{{call_to_action_url}}" 
                   style="background: #f6ad55; color: white; padding: 15px 30px; 
                          text-decoration: none; border-radius: 8px; display: inline-block; 
                          font-size: 16px; font-weight: 600; transition: all 0.3s ease;">
                    {{call_to_action_text}}
                </a>
            </div>
            {{/if}}
            
            <p style="color: #718096; font-size: 14px; line-height: 1.6; margin: 20px 0 0 0;">
                Следите за нашими новостями, чтобы не пропустить лучшие предложения!
            </p>
        </div>
        
        <!-- Footer -->
        <div style="background: #f7fafc; padding: 30px; text-align: center; border-top: 1px solid #e2e8f0;">
            <p style="margin: 0; color: #718096; font-size: 12px;">
                © 2024 Arendix. Все права защищены.
            </p>
            <p style="margin: 5px 0 0 0; color: #a0aec0; font-size: 12px;">
                Отправлено с {{email_from}}
            </p>
        </div>
    </div>
</body>
</html>',
    'Шаблон для рассылки новостей и акций',
    'news'
),
(
    'Уведомление продавцам',
    'Важная информация для продавцов Arendix 📢',
    '<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Уведомление для продавцов</title>
</head>
<body style="font-family: Arial, sans-serif; margin: 0; padding: 0; background-color: #f4f4f4;">
    <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
        <!-- Header -->
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; color: white;">
            <h1 style="margin: 0; font-size: 28px; font-weight: 300;">Arendix</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9; font-size: 16px;">Уведомление для продавцов</p>
        </div>
        
        <!-- Content -->
        <div style="padding: 40px 30px;">
            <h2 style="color: #2d3748; margin: 0 0 20px 0; font-size: 24px;">
                {{campaign_title}}
            </h2>
            
            <p style="color: #4a5568; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                Здравствуйте, <strong>{{user_name}}</strong>!
            </p>
            
            <div style="background: #f7fafc; border-left: 4px solid #48bb78; padding: 20px; border-radius: 0 8px 8px 0; margin: 20px 0;">
                <p style="margin: 0; color: #2d3748; font-size: 16px; line-height: 1.6;">
                    {{campaign_content}}
                </p>
            </div>
            
            {{#if call_to_action}}
            <div style="text-align: center; margin: 30px 0;">
                <a href="{{call_to_action_url}}" 
                   style="background: #48bb78; color: white; padding: 15px 30px; 
                          text-decoration: none; border-radius: 8px; display: inline-block; 
                          font-size: 16px; font-weight: 600; transition: all 0.3s ease;">
                    {{call_to_action_text}}
                </a>
            </div>
            {{/if}}
            
            <p style="color: #718096; font-size: 14px; line-height: 1.6; margin: 20px 0 0 0;">
                Спасибо, что вы с нами! Вместе мы делаем платформу лучше.
            </p>
        </div>
        
        <!-- Footer -->
        <div style="background: #f7fafc; padding: 30px; text-align: center; border-top: 1px solid #e2e8f0;">
            <p style="margin: 0; color: #718096; font-size: 12px;">
                © 2024 Arendix. Все права защищены.
            </p>
            <p style="margin: 5px 0 0 0; color: #a0aec0; font-size: 12px;">
                Отправлено с {{email_from}}
            </p>
        </div>
    </div>
</body>
</html>',
    'Шаблон для уведомлений продавцам',
    'sellers'
);

-- Создание функции для обновления времени изменения
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Создание триггеров для автоматического обновления времени
CREATE TRIGGER update_email_templates_updated_at 
    BEFORE UPDATE ON email_templates 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_email_campaigns_updated_at 
    BEFORE UPDATE ON email_campaigns 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
