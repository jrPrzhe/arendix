const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5433,
  database: process.env.DB_NAME || 'arenda_platform',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'admin',
});

async function checkReviewsData() {
  try {
    console.log('🔍 Проверяем данные отзывов и их связи...');
    
    // 1. Проверяем все отзывы в reviews_new
    console.log('\n1️⃣ Проверяем все отзывы в reviews_new...');
    const allReviews = await pool.query(`
      SELECT 
        r.*,
        b.status as booking_status,
        p.title as product_title,
        p.category_id,
        c.name as category_name,
        reviewer.first_name as reviewer_first_name,
        reviewer.last_name as reviewer_last_name,
        reviewer.role as reviewer_role,
        reviewed.first_name as reviewed_first_name,
        reviewed.last_name as reviewed_last_name,
        reviewed.role as reviewed_role
      FROM reviews_new r
      JOIN bookings b ON r.booking_id = b.id
      JOIN products p ON b.product_id = p.id
      LEFT JOIN categories c ON p.category_id = c.id
      JOIN users reviewer ON r.reviewer_id = reviewer.id
      JOIN users reviewed ON r.reviewed_id = reviewed.id
      ORDER BY r.created_at DESC
    `);
    
    console.log(`📊 Найдено отзывов: ${allReviews.rows.length}`);
    allReviews.rows.forEach((review, index) => {
      console.log(`\n📋 Отзыв ${index + 1}:`);
      console.log(`   • ID: ${review.id}`);
      console.log(`   • Рейтинг: ${review.rating}/5`);
      console.log(`   • Комментарий: ${review.comment}`);
      console.log(`   • Статус: ${review.status}`);
      console.log(`   • Товар: ${review.product_title}`);
      console.log(`   • Категория: ${review.category_name} (ID: ${review.category_id})`);
      console.log(`   • Кто оставил: ${review.reviewer_first_name} ${review.reviewer_last_name} (${review.reviewer_role})`);
      console.log(`   • О ком: ${review.reviewed_first_name} ${review.reviewed_last_name} (${review.reviewed_role})`);
      console.log(`   • Бронирование: ${review.booking_status}`);
    });
    
    // 2. Проверяем, есть ли отзывы о продавцах
    console.log('\n2️⃣ Проверяем отзывы о продавцах...');
    const sellerReviews = await pool.query(`
      SELECT 
        r.*,
        p.title as product_title,
        c.name as category_name,
        seller.first_name as seller_first_name,
        seller.last_name as seller_last_name,
        client.first_name as client_first_name,
        client.last_name as client_last_name
      FROM reviews_new r
      JOIN bookings b ON r.booking_id = b.id
      JOIN products p ON b.product_id = p.id
      LEFT JOIN categories c ON p.category_id = c.id
      JOIN users seller ON p.seller_id = seller.id
      JOIN users client ON b.client_id = client.id
      WHERE r.reviewed_id = p.seller_id
      ORDER BY r.created_at DESC
    `);
    
    console.log(`📊 Отзывов о продавцах: ${sellerReviews.rows.length}`);
    sellerReviews.rows.forEach((review, index) => {
      console.log(`\n📋 Отзыв о продавце ${index + 1}:`);
      console.log(`   • Рейтинг: ${review.rating}/5`);
      console.log(`   • Товар: ${review.product_title}`);
      console.log(`   • Категория: ${review.category_name}`);
      console.log(`   • Продавец: ${review.seller_first_name} ${review.seller_last_name}`);
      console.log(`   • Клиент: ${review.client_first_name} ${review.client_last_name}`);
    });
    
    // 3. Проверяем, есть ли отзывы о клиентах
    console.log('\n3️⃣ Проверяем отзывы о клиентах...');
    const clientReviews = await pool.query(`
      SELECT 
        r.*,
        p.title as product_title,
        c.name as category_name,
        seller.first_name as seller_first_name,
        seller.last_name as seller_last_name,
        client.first_name as client_first_name,
        client.last_name as client_last_name
      FROM reviews_new r
      JOIN bookings b ON r.booking_id = b.id
      JOIN products p ON b.product_id = p.id
      LEFT JOIN categories c ON p.category_id = c.id
      JOIN users seller ON p.seller_id = seller.id
      JOIN users client ON b.client_id = client.id
      WHERE r.reviewed_id = b.client_id
      ORDER BY r.created_at DESC
    `);
    
    console.log(`📊 Отзывов о клиентах: ${clientReviews.rows.length}`);
    clientReviews.rows.forEach((review, index) => {
      console.log(`\n📋 Отзыв о клиенте ${index + 1}:`);
      console.log(`   • Рейтинг: ${review.rating}/5`);
      console.log(`   • Товар: ${review.product_title}`);
      console.log(`   • Категория: ${review.category_name}`);
      console.log(`   • Продавец: ${review.seller_first_name} ${review.seller_last_name}`);
      console.log(`   • Клиент: ${review.client_first_name} ${review.client_last_name}`);
    });
    
    // 4. Проверяем связи отзывов с пользователями
    console.log('\n4️⃣ Проверяем связи отзывов с пользователями...');
    const reviewConnections = await pool.query(`
      SELECT 
        r.id as review_id,
        r.reviewer_id,
        r.reviewed_id,
        reviewer.first_name as reviewer_first_name,
        reviewer.last_name as reviewer_last_name,
        reviewer.role as reviewer_role,
        reviewed.first_name as reviewed_first_name,
        reviewed.last_name as reviewed_last_name,
        reviewed.role as reviewed_role,
        CASE 
          WHEN r.reviewed_id = p.seller_id THEN 'Отзыв о продавце'
          WHEN r.reviewed_id = b.client_id THEN 'Отзыв о клиенте'
          ELSE 'Неопределенная связь'
        END as review_type
      FROM reviews_new r
      JOIN users reviewer ON r.reviewer_id = reviewer.id
      JOIN users reviewed ON r.reviewed_id = reviewed.id
      JOIN bookings b ON r.booking_id = b.id
      JOIN products p ON b.product_id = p.id
      ORDER BY r.created_at DESC
    `);
    
    console.log(`📊 Связи отзывов: ${reviewConnections.rows.length}`);
    reviewConnections.rows.forEach((connection, index) => {
      console.log(`\n📋 Связь ${index + 1}:`);
      console.log(`   • Тип: ${connection.review_type}`);
      console.log(`   • Кто оставил: ${connection.reviewer_first_name} ${connection.reviewer_last_name} (${connection.reviewer_role})`);
      console.log(`   • О ком: ${connection.reviewed_first_name} ${connection.reviewed_last_name} (${connection.reviewed_role})`);
    });
    
    console.log('\n🎉 Проверка данных завершена!');
    
  } catch (error) {
    console.error('❌ Ошибка:', error);
  } finally {
    await pool.end();
  }
}

checkReviewsData();







