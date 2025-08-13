const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5433,
  database: process.env.DB_NAME || 'arenda_platform',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
});

async function checkSellerData() {
  try {
    console.log('🔍 Проверяем данные продавцов в категории "Свадебный декор"...');
    
    // Получаем ID категории "Свадебный декор"
    const categoryResult = await pool.query(
      'SELECT id FROM categories WHERE name = $1',
      ['Свадебный декор']
    );
    
    if (categoryResult.rows.length === 0) {
      console.log('❌ Категория "Свадебный декор" не найдена');
      return;
    }
    
    const categoryId = categoryResult.rows[0].id;
    console.log(`✅ ID категории "Свадебный декор": ${categoryId}`);
    
    // Проверяем продавцов с товарами в этой категории
    const sellersResult = await pool.query(`
      SELECT DISTINCT
        u.id,
        u.first_name,
        u.last_name,
        u.email,
        u.rating,
        u.total_reviews,
        COUNT(p.id) as products_in_category,
        COUNT(DISTINCT b.id) as bookings_in_category,
        COUNT(DISTINCT CASE WHEN b.status = 'completed' THEN b.id END) as completed_bookings_in_category
      FROM users u
      JOIN products p ON u.id = p.seller_id AND p.category_id = $1 AND p.status = 'active'
      LEFT JOIN bookings b ON p.id = b.product_id
      WHERE u.role = 'seller'
      GROUP BY u.id, u.first_name, u.last_name, u.email, u.rating, u.total_reviews
      ORDER BY u.first_name
    `, [categoryId]);
    
    console.log(`\n📊 Продавцы с товарами в категории "Свадебный декор":`);
    sellersResult.rows.forEach(seller => {
      console.log(`\n   ${seller.first_name} ${seller.last_name} (${seller.email})`);
      console.log(`   Общий рейтинг: ${seller.rating || 'Нет'}`);
      console.log(`   Всего отзывов: ${seller.total_reviews}`);
      console.log(`   Товаров в категории: ${seller.products_in_category}`);
      console.log(`   Заказов в категории: ${seller.bookings_in_category}`);
      console.log(`   Завершенных заказов: ${seller.completed_bookings_in_category}`);
    });
    
    // Проверяем отзывы для этих продавцов
    console.log(`\n🔍 Проверяем отзывы для продавцов...`);
    for (const seller of sellersResult.rows) {
      const reviewsResult = await pool.query(`
        SELECT 
          r.rating,
          r.comment,
          r.created_at,
          b.status as booking_status
        FROM reviews_new r
        JOIN bookings b ON r.booking_id = b.id
        JOIN products p ON b.product_id = p.id
        WHERE p.seller_id = $1 AND p.category_id = $2 AND r.status = 'active'
        ORDER BY r.created_at DESC
      `, [seller.id, categoryId]);
      
      if (reviewsResult.rows.length > 0) {
        console.log(`\n   📝 Отзывы для ${seller.first_name} ${seller.last_name}:`);
        reviewsResult.rows.forEach(review => {
          console.log(`      Рейтинг: ${review.rating}, Статус заказа: ${review.booking_status}`);
        });
      } else {
        console.log(`\n   📝 Отзывов для ${seller.first_name} ${seller.last_name} нет`);
      }
    }
    
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
  } finally {
    await pool.end();
  }
}

checkSellerData();
