const { Pool } = require('pg');
require('dotenv').config();

async function listSellersWithProducts() {
  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5433,
    database: process.env.DB_NAME || 'arenda_platform',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
  });

  try {
    console.log('🔍 Ищем продавцов с товарами...\n');
    
    // Находим всех продавцов с товарами
    const sellersResult = await pool.query(`
      SELECT 
        u.id,
        u.first_name,
        u.last_name,
        u.email,
        COUNT(p.id) as total_products,
        COUNT(CASE WHEN p.status = 'active' THEN 1 END) as active_products,
        COUNT(CASE WHEN p.status = 'moderation' THEN 1 END) as moderation_products,
        COUNT(CASE WHEN p.status = 'draft' THEN 1 END) as draft_products
      FROM users u
      LEFT JOIN products p ON u.id = p.seller_id
      WHERE u.role = 'seller'
      GROUP BY u.id, u.first_name, u.last_name, u.email
      HAVING COUNT(p.id) > 0
      ORDER BY total_products DESC
    `);
    
    console.log(`📊 Найдено продавцов с товарами: ${sellersResult.rows.length}`);
    
    sellersResult.rows.forEach((seller, index) => {
      console.log(`\n${index + 1}. ${seller.first_name} ${seller.last_name} (${seller.email})`);
      console.log(`   ID: ${seller.id}`);
      console.log(`   Всего товаров: ${seller.total_products}`);
      console.log(`   Активных: ${seller.active_products}`);
      console.log(`   На модерации: ${seller.moderation_products}`);
      console.log(`   Черновиков: ${seller.draft_products}`);
    });
    
    // Если есть продавцы с товарами, показываем детали первого
    if (sellersResult.rows.length > 0) {
      const firstSeller = sellersResult.rows[0];
      console.log(`\n🔍 Детали первого продавца (${firstSeller.first_name} ${firstSeller.last_name}):`);
      
      const productsResult = await pool.query(`
        SELECT id, title, status, created_at
        FROM products 
        WHERE seller_id = $1
        ORDER BY created_at DESC
        LIMIT 5
      `, [firstSeller.id]);
      
      console.log(`   Товары:`);
      productsResult.rows.forEach((product, index) => {
        console.log(`     ${index + 1}. ${product.title} (${product.status}) - ${product.created_at}`);
      });
    }
    
  } catch (error) {
    console.error('❌ Ошибка:', error);
  } finally {
    await pool.end();
  }
}

listSellersWithProducts();
