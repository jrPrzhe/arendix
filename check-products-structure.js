const { query } = require('./api/src/config/database');

async function checkProductsStructure() {
  try {
    console.log('🔍 Проверка структуры таблицы products...');
    
    const columns = await query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns 
      WHERE table_name = 'products' 
      ORDER BY ordinal_position
    `);
    
    console.log('📋 Структура таблицы products:');
    columns.rows.forEach(col => {
      console.log(`  ${col.column_name}: ${col.data_type} ${col.is_nullable === 'YES' ? '(nullable)' : '(NOT NULL)'}`);
    });
    
    // Проверяем, есть ли поля для изображений
    const imageFields = columns.rows.filter(col => 
      col.column_name.includes('image') || col.column_name.includes('photo')
    );
    
    console.log('\n🖼️ Поля для изображений:');
    if (imageFields.length > 0) {
      imageFields.forEach(field => {
        console.log(`  ${field.column_name}: ${field.data_type}`);
      });
    } else {
      console.log('  Нет полей для изображений');
    }
    
  } catch (error) {
    console.error('❌ Ошибка:', error);
  } finally {
    process.exit(0);
  }
}

checkProductsStructure();


