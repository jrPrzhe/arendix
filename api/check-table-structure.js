const { query } = require('./src/config/database');

async function checkTableStructure() {
  try {
    console.log('🔍 Проверка структуры таблицы product_images...');
    
    const result = await query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_name = 'product_images'
      ORDER BY ordinal_position
    `);
    
    console.log('📋 Колонки таблицы product_images:');
    result.rows.forEach(col => {
      console.log(`  - ${col.column_name}: ${col.data_type} (nullable: ${col.is_nullable})`);
    });
    
    // Проверяем, есть ли данные в таблице
    const countResult = await query('SELECT COUNT(*) as count FROM product_images');
    console.log(`\n📊 Количество записей в product_images: ${countResult.rows[0].count}`);
    
    if (countResult.rows[0].count > 0) {
      const sampleResult = await query('SELECT * FROM product_images LIMIT 1');
      console.log('\n📝 Пример записи:');
      console.log(JSON.stringify(sampleResult.rows[0], null, 2));
    }
    
  } catch (error) {
    console.error('❌ Ошибка:', error);
  } finally {
    process.exit(0);
  }
}

checkTableStructure();
