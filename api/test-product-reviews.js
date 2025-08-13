const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

async function testProductReviews() {
  console.log('🧪 Тестирование API отзывов о товарах...\n');

  try {
    // 1. Получаем список товаров
    console.log('1️⃣ Получаем список товаров...');
    const productsResult = await pool.query(`
      SELECT id, title, seller_id 
      FROM products 
      LIMIT 3
    `);
    
    if (productsResult.rows.length === 0) {
      console.log('❌ Товары не найдены');
      return;
    }
    
    const product = productsResult.rows[0];
    console.log(`✅ Найден товар: ${product.title} (ID: ${product.id})`);
    console.log(`   Продавец ID: ${product.seller_id}\n`);

    // 2. Получаем отзывы о товаре
    console.log('2️⃣ Получаем отзывы о товаре...');
    const reviewsResult = await pool.query(`
      SELECT r.rating, r.punctuality_rating, r.quality_rating, r.comment, r.created_at,
             reviewer.first_name as reviewer_first_name, reviewer.last_name as reviewer_last_name
      FROM reviews_new r
      JOIN bookings b ON r.booking_id = b.id
      JOIN users reviewer ON r.reviewer_id = reviewer.id
      WHERE b.product_id = $1
      ORDER BY r.created_at DESC
      LIMIT 5
    `, [product.id]);
    
    console.log(`✅ Найдено отзывов: ${reviewsResult.rows.length}`);
    if (reviewsResult.rows.length > 0) {
      reviewsResult.rows.forEach((review, index) => {
        console.log(`   Отзыв ${index + 1}: ${review.rating}/5 звезд, "${review.comment.substring(0, 50)}..."`);
      });
    }
    console.log('');

    // 3. Получаем бронирования для товара
    console.log('3️⃣ Получаем бронирования для товара...');
    const bookingsResult = await pool.query(`
      SELECT b.id, b.status, b.start_date, b.end_date, b.client_id,
             u.first_name, u.last_name
      FROM bookings b
      JOIN users u ON b.client_id = u.id
      WHERE b.product_id = $1
      ORDER BY b.created_at DESC
      LIMIT 5
    `, [product.id]);
    
    console.log(`✅ Найдено бронирований: ${bookingsResult.rows.length}`);
    if (bookingsResult.rows.length > 0) {
      bookingsResult.rows.forEach((booking, index) => {
        console.log(`   Бронирование ${index + 1}: ${booking.status}, клиент: ${booking.first_name} ${booking.last_name}`);
      });
    }
    console.log('');

    // 4. Проверяем структуру таблицы reviews_new
    console.log('4️⃣ Проверяем структуру таблицы reviews_new...');
    const tableStructure = await pool.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_name = 'reviews_new'
      ORDER BY ordinal_position
    `);
    
    console.log('✅ Структура таблицы reviews_new:');
    tableStructure.rows.forEach(col => {
      console.log(`   ${col.column_name}: ${col.data_type} ${col.is_nullable === 'NO' ? 'NOT NULL' : 'NULL'}`);
    });
    console.log('');

    // 5. Проверяем ограничения таблицы
    console.log('5️⃣ Проверяем ограничения таблицы...');
    const constraints = await pool.query(`
      SELECT constraint_name, constraint_type, check_clause
      FROM information_schema.table_constraints tc
      LEFT JOIN information_schema.check_constraints cc ON tc.constraint_name = cc.constraint_name
      WHERE tc.table_name = 'reviews_new'
    `);
    
    console.log('✅ Ограничения таблицы:');
    constraints.rows.forEach(constraint => {
      if (constraint.constraint_type === 'CHECK') {
        console.log(`   ${constraint.constraint_name}: ${constraint.check_clause}`);
      } else {
        console.log(`   ${constraint.constraint_name}: ${constraint.constraint_type}`);
      }
    });

  } catch (error) {
    console.error('❌ Ошибка тестирования:', error);
  } finally {
    await pool.end();
  }
}

// Запускаем тест
testProductReviews();
