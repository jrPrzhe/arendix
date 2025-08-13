const { query } = require('./src/config/database');

async function checkAdminLogs() {
  try {
    console.log('🔍 Проверка таблицы admin_logs...\n');

    // Проверяем существование таблицы
    console.log('1️⃣ Проверка существования таблицы admin_logs...');
    try {
      const tableCheck = await query(`
        SELECT COUNT(*) as count
        FROM admin_logs
      `);
      console.log('✅ Таблица admin_logs существует, записей:', tableCheck.rows[0].count);
    } catch (error) {
      console.log('❌ Таблица admin_logs не существует:', error.message);
      return;
    }

    // Проверяем структуру таблицы
    console.log('\n2️⃣ Структура таблицы admin_logs...');
    try {
      const structure = await query(`
        SELECT column_name, data_type, is_nullable 
        FROM information_schema.columns 
        WHERE table_name = 'admin_logs' 
        ORDER BY ordinal_position
      `);
      
      console.log('📋 Структура таблицы:');
      structure.rows.forEach(row => {
        console.log(`  - ${row.column_name}: ${row.data_type} (${row.is_nullable === 'YES' ? 'nullable' : 'not null'})`);
      });
    } catch (error) {
      console.log('❌ Ошибка получения структуры:', error.message);
    }

    // Пробуем вставить тестовую запись
    console.log('\n3️⃣ Тест вставки записи в admin_logs...');
    try {
      const testLog = await query(`
        INSERT INTO admin_logs (admin_id, action, target_type, target_id, details)
        VALUES ($1, 'test_action', 'test', $2, $3)
        RETURNING id, action, target_type
      `, ['1961db70-8d0a-4cdc-a900-179f519b20c0', 'test-id', JSON.stringify({ test: 'data' })]);
      
      console.log('✅ Тестовая запись создана:', testLog.rows[0]);
      
      // Удаляем тестовую запись
      await query('DELETE FROM admin_logs WHERE id = $1', [testLog.rows[0].id]);
      console.log('✅ Тестовая запись удалена');
      
    } catch (error) {
      console.log('❌ Ошибка вставки тестовой записи:', error.message);
    }

  } catch (error) {
    console.error('❌ Общая ошибка:', error);
  }
}

checkAdminLogs(); 