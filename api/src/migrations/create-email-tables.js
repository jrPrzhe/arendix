const { query } = require('../config/database');

async function createEmailTables() {
  try {
    console.log('🔄 Создание email таблиц...');
    
    // Создание расширения для UUID
    await query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');
    console.log('✅ Расширение uuid-ossp создано');
    
    // Создание таблицы email шаблонов
    await query(`
      CREATE TABLE IF NOT EXISTS email_templates (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        name VARCHAR(255) NOT NULL,
        subject VARCHAR(500) NOT NULL,
        html_content TEXT NOT NULL,
        description TEXT,
        category VARCHAR(100) DEFAULT 'general',
        is_active BOOLEAN DEFAULT true,
        created_by UUID,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Таблица email_templates создана');
    
    // Создание таблицы email кампаний
    await query(`
      CREATE TABLE IF NOT EXISTS email_campaigns (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        name VARCHAR(255) NOT NULL,
        subject VARCHAR(500) NOT NULL,
        html_content TEXT NOT NULL,
        target_groups TEXT[] NOT NULL,
        target_emails TEXT[],
        status VARCHAR(50) DEFAULT 'draft',
        scheduled_at TIMESTAMP WITH TIME ZONE,
        sent_at TIMESTAMP WITH TIME ZONE,
        total_recipients INTEGER DEFAULT 0,
        sent_count INTEGER DEFAULT 0,
        failed_count INTEGER DEFAULT 0,
        created_by UUID,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Таблица email_campaigns создана');
    
    // Создание таблицы логов email кампаний
    await query(`
      CREATE TABLE IF NOT EXISTS email_campaign_logs (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        campaign_id UUID,
        user_id UUID,
        email VARCHAR(255) NOT NULL,
        status VARCHAR(50) NOT NULL,
        sent_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        error_message TEXT,
        message_id VARCHAR(255)
      )
    `);
    console.log('✅ Таблица email_campaign_logs создана');
    
    // Создание индексов
    await query('CREATE INDEX IF NOT EXISTS idx_email_templates_category ON email_templates(category)');
    await query('CREATE INDEX IF NOT EXISTS idx_email_templates_active ON email_templates(is_active)');
    await query('CREATE INDEX IF NOT EXISTS idx_email_campaigns_status ON email_campaigns(status)');
    await query('CREATE INDEX IF NOT EXISTS idx_email_campaigns_scheduled ON email_campaigns(scheduled_at)');
    await query('CREATE INDEX IF NOT EXISTS idx_email_campaign_logs_campaign ON email_campaign_logs(campaign_id)');
    await query('CREATE INDEX IF NOT EXISTS idx_email_campaign_logs_user ON email_campaign_logs(user_id)');
    await query('CREATE INDEX IF NOT EXISTS idx_email_campaign_logs_status ON email_campaign_logs(status)');
    console.log('✅ Индексы созданы');
    
    // Добавление поля notifications_enabled к таблице users (если она существует)
    try {
      await query('ALTER TABLE users ADD COLUMN IF NOT EXISTS notifications_enabled BOOLEAN DEFAULT true');
      console.log('✅ Поле notifications_enabled добавлено к таблице users');
    } catch (error) {
      console.log('⚠️ Таблица users не существует, пропускаем добавление поля');
    }
    
    console.log('✅ Все email таблицы созданы успешно!');
    
  } catch (error) {
    console.error('❌ Ошибка при создании email таблиц:', error);
    throw error;
  }
}

// Запуск если файл вызван напрямую
if (require.main === module) {
  createEmailTables().then(() => {
    console.log('🎉 Email таблицы созданы');
    process.exit(0);
  }).catch((error) => {
    console.error('💥 Ошибка:', error);
    process.exit(1);
  });
}

module.exports = { createEmailTables };
