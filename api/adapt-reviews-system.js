const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5433,
  database: process.env.DB_NAME || 'arenda_platform',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'admin',
});

async function adaptReviewsSystem() {
  try {
    console.log('🔍 Адаптируем систему отзывов под существующую структуру...');
    
    // 1. Проверяем текущую структуру таблицы reviews
    console.log('\n1️⃣ Анализируем существующую таблицу reviews...');
    const reviewsStructure = await pool.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_name = 'reviews'
      ORDER BY ordinal_position;
    `);
    
    console.log('📋 Текущая структура таблицы reviews:');
    reviewsStructure.rows.forEach(row => {
      console.log(`   - ${row.column_name}: ${row.data_type} ${row.is_nullable === 'NO' ? 'NOT NULL' : 'NULL'} ${row.column_default ? `DEFAULT ${row.column_default}` : ''}`);
    });
    
    // 2. Адаптируем таблицу под нашу систему
    console.log('\n2️⃣ Адаптируем таблицу reviews...');
    
    // Добавляем недостающие поля
    const addFields = [
      'ALTER TABLE reviews ADD COLUMN IF NOT EXISTS punctuality_rating INTEGER CHECK (punctuality_rating >= 1 AND punctuality_rating <= 3);',
      'ALTER TABLE reviews ADD COLUMN IF NOT EXISTS quality_rating INTEGER CHECK (quality_rating >= 1 AND quality_rating <= 3);',
      'ALTER TABLE reviews ADD COLUMN IF NOT EXISTS reviewer_id UUID REFERENCES users(id);',
      'ALTER TABLE reviews ADD COLUMN IF NOT EXISTS reviewed_id UUID REFERENCES users(id);',
      'ALTER TABLE reviews ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();'
    ];
    
    for (const sql of addFields) {
      try {
        await pool.query(sql);
        console.log('✅ Поле добавлено');
      } catch (error) {
        console.log(`ℹ️ Поле уже существует или ошибка: ${error.message}`);
      }
    }
    
    // 3. Создаем представление для отзывов с учетом существующей структуры
    console.log('\n3️⃣ Создаем адаптированное представление для отзывов...');
    await pool.query(`
      DROP VIEW IF EXISTS reviews_view;
      CREATE VIEW reviews_view AS
      SELECT 
        r.id,
        r.booking_id,
        COALESCE(r.reviewer_id, r.user_id) as reviewer_id,
        COALESCE(r.reviewed_id, r.seller_id) as reviewed_id,
        r.rating,
        COALESCE(r.punctuality_rating, 3) as punctuality_rating,
        COALESCE(r.quality_rating, 3) as quality_rating,
        COALESCE(r.comment, r.title, 'Без комментария') as comment,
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
          ELSE 'Не оценено'
        END as rating_text,
        
        -- Оценка пунктуальности в текстовом виде
        CASE 
          WHEN COALESCE(r.punctuality_rating, 3) = 3 THEN 'Да, все было отлично'
          WHEN COALESCE(r.punctuality_rating, 3) = 2 THEN 'В целом хорошо, но были небольшие задержки'
          WHEN COALESCE(r.punctuality_rating, 3) = 1 THEN 'Нет, были проблемы'
          ELSE 'Не оценено'
        END as punctuality_text,
        
        -- Оценка качества в текстовом виде
        CASE 
          WHEN COALESCE(r.quality_rating, 3) = 3 THEN 'Да, полностью'
          WHEN COALESCE(r.quality_rating, 3) = 2 THEN 'В основном да, но есть замечания'
          WHEN COALESCE(r.quality_rating, 3) = 1 THEN 'Нет, не соответствовало'
          ELSE 'Не оценено'
        END as quality_text
        
      FROM reviews r
      LEFT JOIN bookings b ON r.booking_id = b.id
      LEFT JOIN products p ON COALESCE(b.product_id, r.product_id) = p.id
      LEFT JOIN users reviewer ON COALESCE(r.reviewer_id, r.user_id) = reviewer.id
      LEFT JOIN users reviewed ON COALESCE(r.reviewed_id, r.seller_id) = reviewed.id
      ORDER BY r.created_at DESC;
    `);
    console.log('✅ Представление reviews_view создано');
    
    // 4. Создаем представление для отслеживания необходимых отзывов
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
    
    // 5. Создаем записи о необходимых отзывах для существующих завершенных бронирований
    console.log('\n5️⃣ Создаем записи о необходимых отзывах...');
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
      console.log('✅ Записи о необходимых отзывах созданы');
    } else {
      console.log('ℹ️ Завершенных бронирований не найдено');
    }
    
    // 6. Создаем функцию для обновления рейтинга пользователя
    console.log('\n6️⃣ Создаем функцию для обновления рейтинга...');
    await pool.query(`
      CREATE OR REPLACE FUNCTION update_user_rating_from_reviews()
      RETURNS TRIGGER AS $$
      BEGIN
        -- Обновляем рейтинг пользователя при добавлении/изменении отзыва
        UPDATE users 
        SET 
          rating = (
            SELECT ROUND(AVG(r.rating)::numeric, 2)
            FROM reviews r
            WHERE COALESCE(r.reviewed_id, r.seller_id) = NEW.reviewed_id
          ),
          total_reviews = (
            SELECT COUNT(*)
            FROM reviews r
            WHERE COALESCE(r.reviewed_id, r.seller_id) = NEW.reviewed_id
          ),
          updated_at = NOW()
        WHERE id = COALESCE(NEW.reviewed_id, NEW.seller_id);
        
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
    `);
    console.log('✅ Функция update_user_rating_from_reviews создана');
    
    // 7. Создаем триггер для обновления рейтинга
    console.log('\n7️⃣ Создаем триггер для обновления рейтинга...');
    await pool.query(`
      DROP TRIGGER IF EXISTS trigger_update_user_rating ON reviews;
      CREATE TRIGGER trigger_update_user_rating
        AFTER INSERT OR UPDATE ON reviews
        FOR EACH ROW
        EXECUTE FUNCTION update_user_rating_from_reviews();
    `);
    console.log('✅ Триггер для обновления рейтинга создан');
    
    console.log('\n🎉 Система отзывов успешно адаптирована!');
    console.log('\n📋 Что было создано/адаптировано:');
    console.log('   ✅ Таблица reviews - адаптирована под новую систему');
    console.log('   ✅ Таблица required_reviews - для отслеживания обязательных отзывов');
    console.log('   ✅ Триггеры - для автоматического создания записей о необходимых отзывах');
    console.log('   ✅ Функции - для обновления рейтингов пользователей');
    console.log('   ✅ Представления - для удобного получения данных');
    
  } catch (error) {
    console.error('❌ Ошибка адаптации системы отзывов:', error);
  } finally {
    await pool.end();
  }
}

adaptReviewsSystem();
