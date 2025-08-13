const { Pool } = require('pg');
require('dotenv').config();

async function testAddViewDB() {
  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'arenda_platform',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
  });

  try {
    console.log('🧪 Тестируем добавление просмотра товара напрямую в БД...');
    
    // Получаем товар
    const productResult = await pool.query('SELECT id, title FROM products LIMIT 1');
    
    if (productResult.rows.length === 0) {
      console.log('❌ Нет доступных товаров для тестирования');
      return;
    }
    
    const product = productResult.rows[0];
    console.log(`✅ Найден товар: ${product.title} (ID: ${product.id})`);
    
    // Проверяем текущую статистику
    console.log('\n📊 Текущая статистика просмотров:');
    const currentStats = await pool.query('SELECT * FROM get_product_views_stats($1)', [product.id]);
    console.log('   Статистика:', currentStats.rows[0]);
    
    // Добавляем просмотр через функцию
    console.log('\n📊 Добавляем просмотр через функцию...');
    const addViewResult = await pool.query(
      'SELECT add_product_view_safe($1, $2, $3, $4)',
      [product.id, '127.0.0.1', 'Test User Agent', 'test-session-123']
    );
    
    const viewAdded = addViewResult.rows[0].add_product_view_safe;
    console.log(`   Просмотр добавлен: ${viewAdded}`);
    
    // Проверяем обновленную статистику
    console.log('\n📊 Обновленная статистика просмотров:');
    const updatedStats = await pool.query('SELECT * FROM get_product_views_stats($1)', [product.id]);
    console.log('   Статистика:', updatedStats.rows[0]);
    
    // Проверяем таблицу просмотров
    console.log('\n📊 Проверяем таблицу product_views:');
    const viewsResult = await pool.query('SELECT * FROM product_views WHERE product_id = $1', [product.id]);
    console.log(`   Количество записей: ${viewsResult.rows.length}`);
    
    if (viewsResult.rows.length > 0) {
      console.log('   Последняя запись:', viewsResult.rows[viewsResult.rows.length - 1]);
    }
    
  } catch (error) {
    console.error('❌ Ошибка тестирования:', error);
  } finally {
    await pool.end();
  }
}

testAddViewDB();
