const { Pool } = require('pg');
require('dotenv').config();

async function testViewsDatabase() {
  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'arenda_platform',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
  });

  try {
    console.log('🧪 Тестируем функции просмотров в базе данных...');
    
    // Проверяем существование таблиц
    console.log('\n1️⃣ Проверяем таблицы...');
    const tables = ['product_views', 'seller_views', 'view_analytics'];
    
    for (const table of tables) {
      const result = await pool.query(`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_name = $1
        );
      `, [table]);
      
      console.log(`   ${table}: ${result.rows[0].exists ? '✅' : '❌'}`);
    }
    
    // Проверяем существование функций
    console.log('\n2️⃣ Проверяем функции...');
    const functions = [
      'add_product_view_safe',
      'add_seller_view_safe', 
      'get_product_views_stats',
      'get_seller_views_stats'
    ];
    
    for (const func of functions) {
      const result = await pool.query(`
        SELECT EXISTS (
          SELECT FROM pg_proc 
          WHERE proname = $1
        );
      `, [func]);
      
      console.log(`   ${func}: ${result.rows[0].exists ? '✅' : '❌'}`);
    }
    
    // Проверяем существование товаров
    console.log('\n3️⃣ Проверяем товары...');
    const productsResult = await pool.query('SELECT id, title FROM products LIMIT 1');
    
    if (productsResult.rows.length > 0) {
      const product = productsResult.rows[0];
      console.log(`   Найден товар: ${product.title} (ID: ${product.id})`);
      
      // Тестируем функцию get_product_views_stats
      console.log('\n4️⃣ Тестируем функцию get_product_views_stats...');
      try {
        const statsResult = await pool.query('SELECT * FROM get_product_views_stats($1)', [product.id]);
        console.log('   ✅ Функция работает:', statsResult.rows[0]);
      } catch (error) {
        console.log('   ❌ Ошибка функции:', error.message);
      }
      
    } else {
      console.log('   ❌ Товары не найдены');
    }
    
  } catch (error) {
    console.error('❌ Ошибка тестирования:', error);
  } finally {
    await pool.end();
  }
}

testViewsDatabase();
