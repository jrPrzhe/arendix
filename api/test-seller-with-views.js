const { Pool } = require('pg');
require('dotenv').config();

async function testSellerWithViews() {
  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5433,
    database: process.env.DB_NAME || 'arenda_platform',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
  });

  try {
    console.log('🧪 Тестируем продавца с существующими просмотрами...\n');
    
    // Находим продавца "asdasd asdasd"
    const sellerResult = await pool.query(`
      SELECT id, first_name, last_name, email
      FROM users 
      WHERE first_name = 'asdasd' AND last_name = 'asdasd'
      LIMIT 1
    `);
    
    if (sellerResult.rows.length === 0) {
      console.log('❌ Продавец "asdasd asdasd" не найден');
      return;
    }
    
    const seller = sellerResult.rows[0];
    console.log('👤 Найден продавец:', seller.first_name, seller.last_name, `(${seller.id})`);
    
    // Проверяем товары этого продавца
    const productsResult = await pool.query(`
      SELECT id, title, status, views_count
      FROM products 
      WHERE seller_id = $1
      ORDER BY views_count DESC
    `, [seller.id]);
    
    console.log(`📦 Товаров у продавца: ${productsResult.rows.length}`);
    productsResult.rows.forEach((product, index) => {
      console.log(`   ${index + 1}. ${product.title} (${product.status}): ${product.views_count} просмотров`);
    });
    
    // Проверяем функцию статистики просмотров
    console.log('\n📊 Тестируем функцию get_seller_views_stats...');
    try {
      const viewsStats = await pool.query('SELECT * FROM get_seller_views_stats($1)', [seller.id]);
      console.log('✅ Статистика просмотров:', viewsStats.rows[0]);
    } catch (error) {
      console.log('❌ Ошибка функции get_seller_views_stats:', error.message);
    }
    
    // Проверяем ручной подсчет просмотров
    console.log('\n🔍 Тестируем ручной подсчет просмотров...');
    try {
      const manualStats = await pool.query(`
        SELECT 
          COUNT(*) as total_views,
          COUNT(DISTINCT pv.viewer_ip) as unique_views,
          COUNT(CASE WHEN pv.view_date = CURRENT_DATE THEN 1 END) as today_views,
          COUNT(CASE WHEN pv.view_date >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as week_views,
          COUNT(CASE WHEN pv.view_date >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as month_views
        FROM product_views pv
        JOIN products p ON pv.product_id = p.id
        WHERE p.seller_id = $1
      `, [seller.id]);
      
      console.log('✅ Ручная статистика:', manualStats.rows[0]);
    } catch (error) {
      console.log('❌ Ошибка ручного подсчета:', error.message);
    }
    
    // Проверяем просмотры по товарам
    console.log('\n👁️ Просмотры по товарам:');
    const viewsByProduct = await pool.query(`
      SELECT 
        p.title,
        COUNT(pv.id) as views_count,
        COUNT(DISTINCT pv.viewer_ip) as unique_views
      FROM products p
      LEFT JOIN product_views pv ON p.id = pv.product_id
      WHERE p.seller_id = $1
      GROUP BY p.id, p.title
      ORDER BY views_count DESC
    `, [seller.id]);
    
    viewsByProduct.rows.forEach(row => {
      console.log(`   - ${row.title}: ${row.views_count} просмотров, ${row.unique_views} уникальных`);
    });
    
  } catch (error) {
    console.error('❌ Ошибка тестирования:', error);
  } finally {
    await pool.end();
  }
}

testSellerWithViews();
