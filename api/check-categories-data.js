const { query } = require('./src/config/database');

async function checkCategoriesData() {
  try {
    console.log('🔍 Проверка данных в таблице categories...');
    
    const result = await query(`
      SELECT id, name, slug, description, icon_url, parent_id, sort_order, is_active, created_at
      FROM categories 
      WHERE is_active = true
      ORDER BY sort_order, name
    `);
    
    console.log(`✅ Найдено категорий: ${result.rows.length}`);
    
    if (result.rows.length === 0) {
      console.log('📝 Таблица категорий пуста. Нужно добавить тестовые данные.');
    } else {
      console.log('📋 Список категорий:');
      result.rows.forEach((category, index) => {
        console.log(`${index + 1}. ${category.name} (${category.slug})`);
      });
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Ошибка при проверке категорий:', error);
    process.exit(1);
  }
}

checkCategoriesData();
