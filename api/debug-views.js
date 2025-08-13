const { Pool } = require('pg');
require('dotenv').config();

async function debugViews() {
  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5433,
    database: process.env.DB_NAME || 'arenda_platform',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
  });

  try {
    console.log('🔍 Диагностика системы просмотров...\n');
    
    // Проверяем все просмотры
    console.log('1️⃣ Все просмотры в системе:');
    const allViews = await pool.query('SELECT * FROM product_views ORDER BY created_at DESC LIMIT 10');
    console.log(`   Найдено просмотров: ${allViews.rows.length}`);
    allViews.rows.forEach((view, index) => {
      console.log(`   ${index + 1}. Товар: ${view.product_id}, IP: ${view.viewer_ip}, Дата: ${view.view_date}`);
    });
    
    // Проверяем товары с просмотрами
    console.log('\n2️⃣ Товары с просмотрами:');
    const productsWithViews = await pool.query(`
      SELECT 
        p.id,
        p.title,
        p.seller_id,
        u.first_name,
        u.last_name,
        COUNT(pv.id) as views_count
      FROM products p
      LEFT JOIN product_views pv ON p.id = pv.product_id
      LEFT JOIN users u ON p.seller_id = u.id
      WHERE pv.id IS NOT NULL
      GROUP BY p.id, p.title, p.seller_id, u.first_name, u.last_name
    `);
    
    console.log(`   Найдено товаров с просмотрами: ${productsWithViews.rows.length}`);
    productsWithViews.rows.forEach(product => {
      console.log(`   - ${product.title} (продавец: ${product.first_name} ${product.last_name}): ${product.views_count} просмотров`);
    });
    
    // Проверяем конкретного продавца
    console.log('\n3️⃣ Проверяем конкретного продавца...');
    const sellerResult = await pool.query(`
      SELECT id, first_name, last_name, email
      FROM users 
      WHERE role = 'seller' 
      LIMIT 1
    `);
    
    if (sellerResult.rows.length > 0) {
      const seller = sellerResult.rows[0];
      console.log(`   Продавец: ${seller.first_name} ${seller.last_name} (${seller.id})`);
      
      // Проверяем товары этого продавца
      const sellerProducts = await pool.query(`
        SELECT id, title, status
        FROM products 
        WHERE seller_id = $1
      `, [seller.id]);
      
      console.log(`   Товаров у продавца: ${sellerProducts.rows.length}`);
      sellerProducts.rows.forEach(product => {
        console.log(`     - ${product.title} (${product.status})`);
      });
      
      // Проверяем просмотры товаров этого продавца
      const sellerViews = await pool.query(`
        SELECT 
          p.title,
          COUNT(pv.id) as views_count,
          COUNT(DISTINCT pv.viewer_ip) as unique_views
        FROM products p
        LEFT JOIN product_views pv ON p.id = pv.product_id
        WHERE p.seller_id = $1
        GROUP BY p.id, p.title
      `, [seller.id]);
      
      console.log(`   Просмотры товаров продавца:`);
      sellerViews.rows.forEach(row => {
        console.log(`     - ${row.title}: ${row.views_count} просмотров, ${row.unique_views} уникальных`);
      });
      
      // Проверяем функцию статистики
      console.log('\n4️⃣ Тестируем функцию get_seller_views_stats...');
      try {
        const stats = await pool.query('SELECT * FROM get_seller_views_stats($1)', [seller.id]);
        console.log(`   Результат функции:`, stats.rows[0]);
      } catch (error) {
        console.log(`   ❌ Ошибка функции:`, error.message);
      }
    }
    
  } catch (error) {
    console.error('❌ Ошибка диагностики:', error);
  } finally {
    await pool.end();
  }
}

debugViews();
