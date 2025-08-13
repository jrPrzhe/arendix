const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5433,
  database: process.env.DB_NAME || 'arenda_platform',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'admin',
});

async function checkAdminActionTypes() {
  try {
    console.log('🔍 Проверяем значения для admin_action_type...\n');
    
    // Проверяем структуру таблицы admin_logs
    const tableInfo = await pool.query(`
      SELECT column_name, data_type, udt_name, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_name = 'admin_logs' AND column_name = 'action_type'
    `);
    
    if (tableInfo.rows.length > 0) {
      console.log('📋 Информация о колонке action_type:');
      console.log(tableInfo.rows[0]);
    } else {
      console.log('❌ Колонка action_type не найдена в таблице admin_logs');
      return;
    }
    
    // Проверяем тип данных
    const udtName = tableInfo.rows[0].udt_name;
    console.log(`\n🔍 Тип данных: ${udtName}`);
    
    // Если это enum, получаем его значения
    if (udtName.startsWith('admin_action_type')) {
      const enumValues = await pool.query(`
        SELECT enumlabel
        FROM pg_enum
        WHERE enumtypid = (SELECT oid FROM pg_type WHERE typname = 'admin_action_type')
        ORDER BY enumsortorder
      `);
      
      console.log('\n✅ Допустимые значения для admin_action_type:');
      enumValues.rows.forEach((row, index) => {
        console.log(`  ${index + 1}. ${row.enumlabel}`);
      });
    }
    
    // Проверяем существующие записи в admin_logs
    const existingActions = await pool.query(`
      SELECT action_type, COUNT(*) as count
      FROM admin_logs
      GROUP BY action_type
      ORDER BY count DESC
    `);
    
    console.log('\n📊 Существующие записи в admin_logs:');
    if (existingActions.rows.length > 0) {
      existingActions.rows.forEach(row => {
        console.log(`  ${row.action_type}: ${row.count} записей`);
      });
    } else {
      console.log('  Записей не найдено');
    }
    
  } catch (error) {
    console.error('❌ Ошибка:', error);
  } finally {
    await pool.end();
  }
}

checkAdminActionTypes();
