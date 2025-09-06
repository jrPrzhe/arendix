const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

// Конфигурация базы данных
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
    const migrationPath = path.join(__dirname, 'database', 'migrations', '039_add_telegram_campaigns.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');

    console.log('📋 Применение миграции 039: Добавление системы Telegram рассылок...');
    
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
    
    // Проверяем индексы
    console.log('🔍 Проверка созданных индексов...');
    
    const indexes = await client.query(`
      SELECT indexname, tablename 
      FROM pg_indexes 
      WHERE tablename IN ('telegram_campaigns', 'telegram_campaign_logs', 'telegram_message_templates')
      ORDER BY tablename, indexname
    `);
    
    console.log('📊 Созданные индексы:');
    indexes.rows.forEach(row => {
      console.log(`  - ${row.indexname} (таблица: ${row.tablename})`);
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

// Запускаем миграцию
applyMigration().catch(console.error);
