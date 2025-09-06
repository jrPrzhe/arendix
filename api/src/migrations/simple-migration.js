const { query } = require('../config/database');

async function runSimpleMigration() {
  try {
    console.log('🔄 Запуск упрощенной миграции...');
    
    // Создание расширения для UUID
    await query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');
    console.log('✅ Расширение uuid-ossp создано');
    
    // Создание ENUM типов
    try {
      await query("CREATE TYPE user_role AS ENUM ('client', 'seller', 'admin')");
      console.log('✅ Тип user_role создан');
    } catch (error) {
      if (error.code === '42710') {
        console.log('⚠️ Тип user_role уже существует');
      } else {
        throw error;
      }
    }
    
    try {
      await query("CREATE TYPE booking_status AS ENUM ('draft', 'pending', 'confirmed', 'paid', 'in_progress', 'completed', 'cancelled')");
      console.log('✅ Тип booking_status создан');
    } catch (error) {
      if (error.code === '42710') {
        console.log('⚠️ Тип booking_status уже существует');
      } else {
        throw error;
      }
    }
    
    try {
      await query("CREATE TYPE payment_status AS ENUM ('pending', 'completed', 'failed', 'refunded')");
      console.log('✅ Тип payment_status создан');
    } catch (error) {
      if (error.code === '42710') {
        console.log('⚠️ Тип payment_status уже существует');
      } else {
        throw error;
      }
    }
    
    try {
      await query("CREATE TYPE product_status AS ENUM ('active', 'inactive', 'archived')");
      console.log('✅ Тип product_status создан');
    } catch (error) {
      if (error.code === '42710') {
        console.log('⚠️ Тип product_status уже существует');
      } else {
        throw error;
      }
    }
    
    // Создание таблицы пользователей
    await query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role user_role NOT NULL DEFAULT 'client',
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        phone VARCHAR(20),
        avatar_url TEXT,
        email_verified BOOLEAN DEFAULT false,
        email_verification_token VARCHAR(255),
        password_reset_token VARCHAR(255),
        password_reset_expires TIMESTAMP,
        rating DECIMAL(3,2) DEFAULT 0,
        total_reviews INTEGER DEFAULT 0,
        notifications_enabled BOOLEAN DEFAULT true,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Таблица users создана');
    
    // Создание email таблиц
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
    
    // Создание индексов для email таблиц
    await query('CREATE INDEX IF NOT EXISTS idx_email_templates_category ON email_templates(category)');
    await query('CREATE INDEX IF NOT EXISTS idx_email_templates_active ON email_templates(is_active)');
    await query('CREATE INDEX IF NOT EXISTS idx_email_campaigns_status ON email_campaigns(status)');
    await query('CREATE INDEX IF NOT EXISTS idx_email_campaigns_scheduled ON email_campaigns(scheduled_at)');
    await query('CREATE INDEX IF NOT EXISTS idx_email_campaign_logs_campaign ON email_campaign_logs(campaign_id)');
    await query('CREATE INDEX IF NOT EXISTS idx_email_campaign_logs_user ON email_campaign_logs(user_id)');
    await query('CREATE INDEX IF NOT EXISTS idx_email_campaign_logs_status ON email_campaign_logs(status)');
    console.log('✅ Индексы для email таблиц созданы');
    
    // Вставка базовых шаблонов с переменными
    await query(`
      INSERT INTO email_templates (id, name, subject, html_content, description, category, is_active, created_by, created_at, updated_at) VALUES
      (
        uuid_generate_v4(),
        'Приветствие новых клиентов',
        'Добро пожаловать в Arendix, {{user.name}}!',
        '<!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>Добро пожаловать в Arendix</title>
        </head>
    console.log('✅ Упрощенная миграция выполнена успешно!');
    
  } catch (error) {
    console.error('❌ Ошибка при выполнении упрощенной миграции:', error);
    throw error;
  }
}

// Запуск если файл вызван напрямую
if (require.main === module) {
  runSimpleMigration().then(() => {
    console.log('🎉 Миграция завершена');
    process.exit(0);
  }).catch((error) => {
    console.error('💥 Ошибка:', error);
    process.exit(1);
  });
}

module.exports = { runSimpleMigration };
