const { query } = require('./src/config/database.js');

async function checkReviewsTable() {
  try {
    console.log('🔍 Проверяем таблицу reviews_new...');
    
    // Проверяем количество записей
    const countResult = await query('SELECT COUNT(*) FROM reviews_new');
    console.log('Количество записей в reviews_new:', countResult.rows[0].count);
    
    // Проверяем структуру таблицы
    const structureResult = await query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns 
      WHERE table_name = 'reviews_new' 
      ORDER BY ordinal_position
    `);
    
    console.log('\nСтруктура таблицы reviews_new:');
    structureResult.rows.forEach(row => {
      console.log(`  ${row.column_name}: ${row.data_type} (${row.is_nullable === 'YES' ? 'nullable' : 'not null'})`);
    });
    
    // Проверяем несколько записей
    const sampleResult = await query('SELECT * FROM reviews_new LIMIT 3');
    console.log('\nПримеры записей:');
    sampleResult.rows.forEach((row, index) => {
      console.log(`  Запись ${index + 1}:`, row);
    });
    
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
  }
}

checkReviewsTable();
