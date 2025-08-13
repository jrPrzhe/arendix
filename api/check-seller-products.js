const { Pool } = require('pg');
require('dotenv').config();

async function checkSellerProducts() {
  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5433,
    database: process.env.DB_NAME || 'arenda_platform',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
  });

  try {
    console.log('🔍 Проверяем товары продавца...\n');
    
    // Находим продавца
    const sellerResult = await pool.query(`
      SELECT id, first_name, last_name, email
      FROM users 
      WHERE role = 'seller' 
      LIMIT 1
    `);
    
    if (sellerResult.rows.length === 0) {
      console.log('❌ Продавцы не найдены');
      return;
    }
    
    const seller = sellerResult.rows[0];
    console.log('👤 Продавец:', seller.first_name, seller.last_name);
    
    // Проверяем все товары продавца
    const productsResult = await pool.query(`
      SELECT id, title, status, created_at
      FROM products 
      WHERE seller_id = $1
      ORDER BY created_at DESC
    `, [seller.id]);
    
    console.log(`📦 Всего товаров у продавца: ${productsResult.rows.length}`);
    productsResult.rows.forEach((product, index) => {
      console.log(`   ${index + 1}. ${product.title} (${product.status}) - создан: ${product.created_at}`);
    });
    
    // Проверяем товары по статусам
    const statusCounts = await pool.query(`
      SELECT status, COUNT(*) as count
      FROM products 
      WHERE seller_id = $1
      GROUP BY status
    `, [seller.id]);
    
    console.log('\n📊 Статистика по статусам:');
    statusCounts.rows.forEach(row => {
      console.log(`   - ${row.status}: ${row.count} товаров`);
    });
    
  } catch (error) {
    console.error('❌ Ошибка:', error);
  } finally {
    await pool.end();
  }
}

checkSellerProducts();
