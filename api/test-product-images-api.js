const { Pool } = require('pg');
require('dotenv').config();

async function testProductImagesAPI() {
  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5433,
    database: process.env.DB_NAME || 'arenda_platform',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
  });

  try {
    console.log('🔧 Тестируем API для работы с фотографиями товаров...\n');
    
    // Находим товар продавца
    const productResult = await pool.query(`
      SELECT p.id, p.title, u.email
      FROM products p
      JOIN users u ON p.seller_id = u.id
      WHERE u.role = 'seller' AND p.status = 'active'
      LIMIT 1
    `);
    
    if (productResult.rows.length === 0) {
      console.log('❌ Товары продавцов не найдены');
      return;
    }
    
    const product = productResult.rows[0];
    console.log('📦 Найден товар:', product.title);
    console.log('👤 Продавец:', product.email);
    
    // Проверяем фотографии товара
    console.log('\n📸 Проверяем фотографии товара...');
    const imagesResult = await pool.query(`
      SELECT 
        id,
        image_url,
        is_main,
        created_at
      FROM product_images 
      WHERE product_id = $1 
      ORDER BY is_main DESC, created_at ASC
    `, [product.id]);
    
    if (imagesResult.rows.length === 0) {
      console.log('❌ Фотографии не найдены');
      console.log('💡 Добавьте несколько фотографий к товару для тестирования');
    } else {
      console.log('✅ Найдено фотографий:', imagesResult.rows.length);
      imagesResult.rows.forEach((img, index) => {
        console.log(`  ${index + 1}. ${img.is_main ? '⭐' : '📷'} ${img.image_url}`);
      });
    }
    
    // Проверяем функцию get_seller_views_stats
    console.log('\n👁️ Проверяем функцию get_seller_views_stats...');
    try {
      const sellerResult = await pool.query(`
        SELECT seller_id FROM products WHERE id = $1
      `, [product.id]);
      
      if (sellerResult.rows.length > 0) {
        const sellerId = sellerResult.rows[0].seller_id;
        const statsResult = await pool.query('SELECT * FROM get_seller_views_stats($1)', [sellerId]);
        console.log('✅ Статистика просмотров продавца:', statsResult.rows[0]);
      }
    } catch (error) {
      console.log('⚠️ Ошибка получения статистики просмотров:', error.message);
    }
    
  } catch (error) {
    console.error('❌ Ошибка:', error);
  } finally {
    await pool.end();
  }
}

testProductImagesAPI();
