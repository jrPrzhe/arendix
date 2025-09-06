const { query } = require('./api/src/config/database');

async function getUserData() {
  try {
    console.log('🔍 Получаем данные пользователя...\n');
    
    // Получаем данные пользователя
    const userResult = await query('SELECT id, email, store_name FROM users WHERE email = $1', ['topbloggirs@gmail.com']);
    
    if (userResult.rows.length === 0) {
      console.log('❌ Пользователь topbloggirs@gmail.com не найден');
      return;
    }
    
    const user = userResult.rows[0];
    console.log('👤 Данные пользователя:');
    console.log('   ID:', user.id);
    console.log('   Email:', user.email);
    console.log('   Store Name:', user.store_name);
    
    // Получаем категории
    console.log('\n📂 Доступные категории:');
    const categoriesResult = await query('SELECT id, name, slug FROM categories ORDER BY name');
    categoriesResult.rows.forEach((cat, i) => {
      console.log(`${i+1}. ${cat.name} (id: ${cat.id}, slug: ${cat.slug})`);
    });
    
    // Проверяем существующие товары пользователя
    console.log('\n🛍️  Существующие товары:');
    const productsResult = await query('SELECT COUNT(*) as count FROM products WHERE seller_id = $1', [user.id]);
    console.log('   Количество товаров:', productsResult.rows[0].count);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
    process.exit(1);
  }
}

getUserData();

