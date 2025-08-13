const { query } = require('./src/config/database.js');
const fs = require('fs');
const path = require('path');

async function runMigration() {
  try {
    console.log('🔍 Запуск миграции настроек магазина продавца...');
    
    // Читаем файл миграции
    const migrationPath = path.join(__dirname, 'migrations', '004_seller_store_settings.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    // Выполняем миграцию
    await query(migrationSQL);
    
    console.log('✅ Миграция успешно выполнена!');
    
    // Проверяем, что таблицы созданы
    const tables = [
      'seller_category_settings',
      'seller_schedule', 
      'seller_banners'
    ];
    
    for (const table of tables) {
      const result = await query(`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_name = $1
        );
      `, [table]);
      
      if (result.rows[0].exists) {
        console.log(`✅ Таблица ${table} создана`);
      } else {
        console.log(`❌ Таблица ${table} не найдена`);
      }
    }
    
  } catch (error) {
    console.error('❌ Ошибка выполнения миграции:', error);
  } finally {
    process.exit(0);
  }
}

runMigration(); 