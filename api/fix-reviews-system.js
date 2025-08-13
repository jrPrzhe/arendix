const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5433,
  database: process.env.DB_NAME || 'arenda_platform',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'admin',
});

async function fixReviewsSystem() {
  try {
    console.log('🔍 Исправляем систему отзывов...');
    
    // Проверяем, что создалось
    console.log('\n1️⃣ Проверяем созданные таблицы...');
    const tablesResult = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name IN ('reviews', 'required_reviews')
      ORDER BY table_name;
    `);
    
    console.log('📋 Созданные таблицы:');
    tablesResult.rows.forEach(row => {
      console.log(`   - ${row.table_name}`);
    });
    
    // Проверяем структуру таблицы reviews
    console.log('\n2️⃣ Проверяем структуру таблицы reviews...');
    const reviewsStructure = await pool.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_name = 'reviews'
      ORDER BY ordinal_position;
    `);
    
    console.log('📋 Структура таблицы reviews:');
    reviewsStructure.rows.forEach(row => {
      console.log(`   - ${row.column_name}: ${row.data_type} ${row.is_nullable === 'NO' ? 'NOT NULL' : 'NULL'} ${row.column_default ? `DEFAULT ${row.column_default}` : ''}`);
    });
    
    // Создаем исправленное представление для отзывов
    console.log('\n3️⃣ Создаем исправленное представление для отзывов...');
    await pool.query(`
      DROP VIEW IF EXISTS reviews_view;
      CREATE VIEW reviews_view AS
      SELECT 
        r.id,
        r.booking_id,
        r.reviewer_id,
        r.reviewed_id,
        r.rating,
        r.punctuality_rating,
        r.quality_rating,
        r.comment,
        r.created_at,
        
        -- Информация о бронировании
        b.status as booking_status,
        p.title as product_title,
        
        -- Информация о том, кто оставил отзыв
        reviewer.first_name as reviewer_first_name,
        reviewer.last_name as reviewer_last_name,
        reviewer.email as reviewer_email,
        reviewer.role as reviewer_role,
        
        -- Информация о том, о ком отзыв
        reviewed.first_name as reviewed_first_name,
        reviewed.last_name as reviewed_last_name,
        reviewed.email as reviewed_email,
        reviewed.role as reviewed_role,
        
        -- Рейтинг в текстовом виде
        CASE 
          WHEN r.rating = 5 THEN 'Отлично'
          WHEN r.rating = 4 THEN 'Хорошо'
          WHEN r.rating = 3 THEN 'Удовлетворительно'
          WHEN r.rating = 2 THEN 'Плохо'
          WHEN r.rating = 1 THEN 'Очень плохо'
        END as rating_text,
        
        -- Оценка пунктуальности в текстовом виде
        CASE 
          WHEN r.punctuality_rating = 3 THEN 'Да, все было отлично'
          WHEN r.punctuality_rating = 2 THEN 'В целом хорошо, но были небольшие задержки'
          WHEN r.punctuality_rating = 1 THEN 'Нет, были проблемы'
        END as punctuality_text,
        
        -- Оценка качества в текстовом виде
        CASE 
          WHEN r.quality_rating = 3 THEN 'Да, полностью'
          WHEN r.quality_rating = 2 THEN 'В основном да, но есть замечания'
          WHEN r.quality_rating = 1 THEN 'Нет, не соответствовало'
        END as quality_text
        
      FROM reviews r
      JOIN bookings b ON r.booking_id = b.id
      JOIN products p ON b.product_id = p.id
      JOIN users reviewer ON r.reviewer_id = reviewer.id
      JOIN users reviewed ON r.reviewed_id = reviewed.id
      ORDER BY r.created_at DESC;
    `);
    console.log('✅ Представление reviews_view исправлено');
    
    // Создаем представление для отслеживания необходимых отзывов
    console.log('\n4️⃣ Создаем представление для отслеживания необходимых отзывов...');
    await pool.query(`
      DROP VIEW IF EXISTS pending_reviews_view;
      CREATE VIEW pending_reviews_view AS
      SELECT 
        rr.id,
        rr.booking_id,
        rr.seller_review_required,
        rr.client_review_required,
        rr.seller_review_submitted,
        rr.client_review_submitted,
        
        -- Информация о бронировании
        b.status as booking_status,
        b.completed_at,
        p.title as product_title,
        
        -- Информация о продавце
        seller.id as seller_id,
        seller.first_name as seller_first_name,
        seller.last_name as seller_last_name,
        seller.email as seller_email,
        
        -- Информация о клиенте
        client.id as client_id,
        client.first_name as client_first_name,
        client.last_name as client_last_name,
        client.email as client_email,
        
        -- Статус отзывов
        CASE 
          WHEN rr.seller_review_required AND NOT rr.seller_review_submitted THEN 'Ожидает отзыв от продавца'
          WHEN rr.client_review_required AND NOT rr.client_review_submitted THEN 'Ожидает отзыв от клиента'
          WHEN rr.seller_review_required AND rr.client_review_required AND rr.seller_review_submitted AND rr.client_review_submitted THEN 'Все отзывы оставлены'
          ELSE 'Частично заполнено'
        END as review_status
        
      FROM required_reviews rr
      JOIN bookings b ON rr.booking_id = b.id
      JOIN products p ON b.product_id = p.id
      JOIN users seller ON b.seller_id = seller.id
      JOIN users client ON b.client_id = client.id
      WHERE b.status = 'completed'
      ORDER BY b.completed_at DESC;
    `);
    console.log('✅ Представление pending_reviews_view создано');
    
    // Тестируем создание отзыва для существующего завершенного бронирования
    console.log('\n5️⃣ Тестируем создание записи о необходимых отзывах...');
    const completedBookings = await pool.query(`
      SELECT id, status, completed_at
      FROM bookings 
      WHERE status = 'completed'
      LIMIT 5;
    `);
    
    if (completedBookings.rows.length > 0) {
      console.log(`📋 Найдено завершенных бронирований: ${completedBookings.rows.length}`);
      completedBookings.rows.forEach(booking => {
        console.log(`   - ID: ${booking.id}, Завершено: ${booking.completed_at}`);
      });
      
      // Создаем записи о необходимых отзывах для существующих завершенных бронирований
      for (const booking of completedBookings.rows) {
        await pool.query(`
          INSERT INTO required_reviews (booking_id, seller_review_required, client_review_required)
          VALUES ($1, TRUE, TRUE)
          ON CONFLICT (booking_id) DO NOTHING;
        `, [booking.id]);
      }
      console.log('✅ Записи о необходимых отзывах созданы для существующих бронирований');
    } else {
      console.log('ℹ️ Завершенных бронирований не найдено');
    }
    
    console.log('\n🎉 Система отзывов успешно исправлена!');
    
  } catch (error) {
    console.error('❌ Ошибка исправления системы отзывов:', error);
  } finally {
    await pool.end();
  }
}

fixReviewsSystem();
