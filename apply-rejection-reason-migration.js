const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

// Конфигурация базы данных
const pool = new Pool({
  host: 'localhost',
  port: 5433,
  database: 'arenda_platform',
  user: 'postgres',
  password: 'admin',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

async function applyMigration() {
  const client = await pool.connect();
  
  try {
    console.log('🚀 Начинаем применение миграции 038: Добавление поля rejection_reason...');
    
    // Читаем файл миграции
    const migrationPath = path.join(__dirname, 'database', 'migrations', '038_add_rejection_reason_to_bookings.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    console.log('📋 Содержимое миграции:');
    console.log(migrationSQL);
    
    // Применяем миграцию
    console.log('🔧 Применяем миграцию...');
    await client.query('BEGIN');
    
    // Выполняем всю миграцию как одну команду
    await client.query(migrationSQL);
    
    await client.query('COMMIT');
    console.log('✅ Миграция успешно применена!');
    
    // Проверяем, что поля добавлены
    console.log('🔍 Проверяем структуру таблицы bookings...');
    const checkResult = await client.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns 
      WHERE table_name = 'bookings' 
      AND column_name IN ('rejection_reason', 'cancel_reason')
      ORDER BY column_name
    `);
    
    console.log('📊 Результат проверки:');
    checkResult.rows.forEach(row => {
      console.log(`  ${row.column_name}: ${row.data_type} (nullable: ${row.is_nullable})`);
    });
    
    if (checkResult.rows.length === 0) {
      console.log('⚠️  Поля не найдены в таблице');
    } else {
      console.log('✅ Поля успешно добавлены в таблицу bookings');
    }
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Ошибка применения миграции:', error);
    throw error;
  } finally {
    client.release();
  }
}

async function main() {
  try {
    await applyMigration();
    console.log('🎉 Миграция завершена успешно!');
  } catch (error) {
    console.error('💥 Критическая ошибка:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

main();
