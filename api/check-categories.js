const { query } = require('./src/config/database');

async function checkCategories() {
  try {
    console.log('🔍 Проверка категорий в базе данных...');
    
    const result = await query('SELECT id, name FROM categories ORDER BY id');
    
    console.log('✅ Найдено категорий:', result.rows.length);
    result.rows.forEach(category => {
      console.log(`   ID: ${category.id}, Название: ${category.name}`);
    });
    
  } catch (error) {
    console.error('❌ Ошибка проверки категорий:', error.message);
  } finally {
    process.exit(0);
  }
}

checkCategories(); 