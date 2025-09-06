const { query } = require('./api/src/config/database');

async function getCategoryIds() {
  try {
    console.log('📂 Получаем ID категорий...\n');
    
    const result = await query('SELECT id, name, slug FROM categories ORDER BY name');
    
    console.log('// ID категорий для скрипта:');
    console.log('const CATEGORIES = [');
    
    result.rows.forEach((cat) => {
      console.log(`  { id: '${cat.id}', name: '${cat.name}' },`);
    });
    
    console.log('];');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
    process.exit(1);
  }
}

getCategoryIds();

