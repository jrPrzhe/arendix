const { Client } = require('pg');
const fs = require('fs');

const config = {
  host: 'localhost',
  port: 5433,
  database: 'arenda_platform',
  user: 'postgres',
  password: 'admin'
};

async function applyMigration() {
  const client = new Client(config);
  
  try {
    console.log('🔌 Подключение к базе данных...');
    await client.connect();
    console.log('✅ Подключение успешно установлено');

    // Читаем файл миграции
    const migrationSQL = fs.readFileSync('create-missing-telegram-tables.sql', 'utf8');

    console.log('📋 Применение упрощенной миграции для Telegram кампаний...');
    
    // Выполняем миграцию
    await client.query(migrationSQL);
    
    console.log('✅ Миграция успешно применена!');
    
    // Проверяем созданные таблицы
    console.log('🔍 Проверка созданных таблиц...');
    
    const tables = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name IN ('telegram_campaigns', 'telegram_campaign_logs', 'telegram_message_templates')
      ORDER BY table_name
    `);
    
    console.log('📊 Созданные таблицы:');
    tables.rows.forEach(row => {
      console.log(`  - ${row.table_name}`);
    });
    
    console.log('\n🎉 Миграция Telegram рассылок успешно завершена!');
    console.log('\n📱 Теперь вы можете:');
    console.log('  1. Создавать шаблоны сообщений');
    console.log('  2. Создавать кампании рассылки');
    console.log('  3. Управлять целевой аудиторией');
    console.log('  4. Отслеживать статистику доставки');
    
  } catch (error) {
    console.error('❌ Ошибка при применении миграции:', error);
    process.exit(1);
  } finally {
    await client.end();
    console.log('🔌 Соединение с базой данных закрыто');
  }
}

applyMigration().catch(console.error);
