const pool = require('./src/config/database');
const fs = require('fs');
const path = require('path');

async function runMigration() {
  try {
    console.log('📋 Применение миграции для таблицы notifications...');
    
    const migrationPath = path.join(__dirname, '..', 'database', 'migrations', 'update-notifications-table.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    await pool.query(migrationSQL);
    console.log('✅ Миграция успешно применена');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Ошибка применения миграции:', error.message);
    process.exit(1);
  }
}

runMigration(); 