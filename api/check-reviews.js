const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5433,
  database: process.env.DB_NAME || 'arenda_platform',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
});

async function checkReviews() {
  try {
    console.log('🔍 Проверяем отзывы в базе данных...');
    
    // Проверяем все отзывы
    const allReviewsResult = await pool.query(`
      SELECT 
        r.id,
        r.rating,
        r.comment,
        r.status,
        r.created_at,
        b.id as booking_id,
        b.status as booking_status,
        u.first_name,
        u.last_name,
        p.title as product_name,
        c.name as category_name
      FROM reviews_new r
      JOIN bookings b ON r.booking_id = b.id
      JOIN products p ON b.product_id = p.id
      JOIN categories c ON p.category_id = c.id
      JOIN users u ON p.seller_id = u.id
      ORDER BY r.created_at DESC
    `);
    
    console.log(`✅ Всего отзывов: ${allReviewsResult.rows.length}`);
    allReviewsResult.rows.forEach(review => {
      console.log(`\n   📝 Отзыв ID: ${review.id}`);
      console.log(`      Рейтинг: ${review.rating}`);
      console.log(`      Статус: ${review.status}`);
      console.log(`      Продавец: ${review.first_name} ${review.last_name}`);
      console.log(`      Товар: ${review.product_name} (${review.category_name})`);
      console.log(`      Заказ: ${review.booking_id} (${review.booking_status})`);
    });
    
    // Проверяем отзывы для продавца "444 444"
    console.log(`\n🔍 Проверяем отзывы для продавца "444 444"...`);
    const sellerReviewsResult = await pool.query(`
      SELECT 
        r.id,
        r.rating,
        r.comment,
        r.status,
        r.created_at,
        b.id as booking_id,
        b.status as booking_status,
        p.title as product_name,
        c.name as category_name
      FROM reviews_new r
      JOIN bookings b ON r.booking_id = b.id
      JOIN products p ON b.product_id = p.id
      JOIN categories c ON p.category_id = c.id
      JOIN users u ON p.seller_id = u.id
      WHERE u.email = '4@mail.ru'
      ORDER BY r.created_at DESC
    `);
    
    console.log(`✅ Отзывов для продавца "444 444": ${sellerReviewsResult.rows.length}`);
    sellerReviewsResult.rows.forEach(review => {
      console.log(`\n   📝 Отзыв ID: ${review.id}`);
      console.log(`      Рейтинг: ${review.rating}`);
      console.log(`      Статус: ${review.status}`);
      console.log(`      Товар: ${review.product_name} (${review.category_name})`);
      console.log(`      Заказ: ${review.booking_id} (${review.booking_status})`);
    });
    
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
  } finally {
    await pool.end();
  }
}

checkReviews();
