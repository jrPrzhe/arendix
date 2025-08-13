const pool = require('./src/config/database');
const fs = require('fs');
const path = require('path');

const migrations = [
  '001_initial_schema.sql',
  '002_advanced_features.sql',
  'fix-bookings-table.sql',
  'update-booking-status-cycle-fixed.sql',
  'add-chat-only-status.sql',
  'add-chats-table.sql',
  'add-chat-logs.sql',
  'add-show-in-store-field.sql',
  'create-notifications-table.sql',
  'update-notifications-table.sql',
  'add-email-verification.sql',
  'add-admin-action-types.sql',
  'add-payment-required-column.sql'
];

async function runMigrations() {
  try {
    console.log('🚀 Начинаем применение миграций...');
    
    for (const migrationFile of migrations) {
      console.log(`📋 Применение миграции: ${migrationFile}`);
      
      const migrationPath = path.join(__dirname, '..', 'database', 'migrations', migrationFile);
      
      if (!fs.existsSync(migrationPath)) {
        console.log(`⚠️ Файл миграции не найден: ${migrationFile}`);
        continue;
      }
      
      const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
      
      try {
        await pool.query(migrationSQL);
        console.log(`✅ Миграция ${migrationFile} успешно применена`);
      } catch (error) {
        if (error.message.includes('уже существует') || error.message.includes('already exists')) {
          console.log(`ℹ️ Миграция ${migrationFile} уже применена`);
        } else {
          console.error(`❌ Ошибка в миграции ${migrationFile}:`, error.message);
          // Продолжаем с другими миграциями
        }
      }
    }
    
    console.log('🎉 Все миграции обработаны');
    process.exit(0);
  } catch (error) {
    console.error('❌ Критическая ошибка:', error.message);
    process.exit(1);
  }
}

runMigrations(); 