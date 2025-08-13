const { query } = require('./src/config/database');
const fs = require('fs');
const path = require('path');

async function addCancelReasonColumn() {
  try {
    console.log('🔧 Добавляем столбец cancel_reason в таблицу bookings...');
    
    // Читаем SQL файл
    const sqlPath = path.join(__dirname, 'add-cancel-reason-column.sql');
    const sqlContent = fs.readFileSync(sqlPath, 'utf8');
    
    // Выполняем миграцию
    await query(sqlContent);
    
    console.log('✅ Столбец cancel_reason успешно добавлен');
    
    // Проверяем, что столбец добавлен
    console.log('🔍 Проверяем структуру таблицы bookings...');
    const columnsCheck = await query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_name = 'bookings' 
      ORDER BY ordinal_position
    `);
    
    console.log('📋 Структура таблицы bookings:');
    columnsCheck.rows.forEach(column => {
      console.log(`  - ${column.column_name}: ${column.data_type} (nullable: ${column.is_nullable})`);
    });
    
    // Проверяем конкретно столбец cancel_reason
    const cancelReasonCheck = await query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'bookings' AND column_name = 'cancel_reason'
    `);
    
    if (cancelReasonCheck.rows.length > 0) {
      console.log('✅ Столбец cancel_reason найден в таблице');
      console.log('📝 Детали столбца:', cancelReasonCheck.rows[0]);
    } else {
      console.log('❌ Столбец cancel_reason не найден в таблице');
    }
    
    console.log('🎉 Миграция применена успешно!');
    
  } catch (error) {
    console.error('❌ Ошибка при применении миграции:', error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

// Запускаем миграцию
addCancelReasonColumn();
