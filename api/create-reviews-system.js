const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5433,
  database: process.env.DB_NAME || 'arenda_platform',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'admin',
});

async function createReviewsSystem() {
  try {
    console.log('🔍 Создаем систему обязательных отзывов...');
    
    // 1. Создаем таблицу для отзывов
    console.log('\n1️⃣ Создаем таблицу reviews...');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS reviews (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
        reviewer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        reviewed_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        
        -- Основная оценка (1-5 звезд)
        rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
        
        -- Детальные оценки
        punctuality_rating INTEGER NOT NULL CHECK (punctuality_rating >= 1 AND punctuality_rating <= 3),
        quality_rating INTEGER NOT NULL CHECK (quality_rating >= 1 AND quality_rating <= 3),
        
        -- Комментарий (обязательный)
        comment TEXT NOT NULL CHECK (length(comment) >= 10),
        
        -- Метаданные
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        
        -- Ограничения
        CONSTRAINT unique_review UNIQUE (booking_id, reviewer_id, reviewed_id),
        CONSTRAINT valid_reviewer CHECK (reviewer_id != reviewed_id)
      );
    `);
    console.log('✅ Таблица reviews создана');
    
    // 2. Создаем таблицу для отслеживания обязательных отзывов
    console.log('\n2️⃣ Создаем таблицу required_reviews...');
    await pool.query(`
      CREATE TABLE IF NOT EXISTS required_reviews (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
        
        -- Кто должен оставить отзыв
        seller_review_required BOOLEAN DEFAULT TRUE,
        client_review_required BOOLEAN DEFAULT TRUE,
        
        -- Кто уже оставил отзыв
        seller_review_submitted BOOLEAN DEFAULT FALSE,
        client_review_submitted BOOLEAN DEFAULT FALSE,
        
        -- Время создания и обновления
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        
        -- Ограничения
        CONSTRAINT unique_booking_review UNIQUE (booking_id)
      );
    `);
    console.log('✅ Таблица required_reviews создана');
    
    // 3. Создаем индексы
    console.log('\n3️⃣ Создаем индексы...');
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_reviews_booking_id ON reviews(booking_id);
      CREATE INDEX IF NOT EXISTS idx_reviews_reviewer_id ON reviews(reviewer_id);
      CREATE INDEX IF NOT EXISTS idx_reviews_reviewed_id ON reviews(reviewed_id);
      CREATE INDEX IF NOT EXISTS idx_reviews_rating ON reviews(rating);
      CREATE INDEX IF NOT EXISTS idx_required_reviews_booking_id ON required_reviews(booking_id);
      CREATE INDEX IF NOT EXISTS idx_required_reviews_pending ON required_reviews(seller_review_required, client_review_required);
    `);
    console.log('✅ Индексы созданы');
    
    // 4. Создаем функцию для автоматического создания записей о необходимых отзывах
    console.log('\n4️⃣ Создаем функцию для автоматического создания записей о необходимых отзывах...');
    await pool.query(`
      CREATE OR REPLACE FUNCTION create_required_reviews()
      RETURNS TRIGGER AS $$
      BEGIN
        -- Создаем запись о необходимых отзывах при завершении аренды
        IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
          INSERT INTO required_reviews (booking_id, seller_review_required, client_review_required)
          VALUES (NEW.id, TRUE, TRUE)
          ON CONFLICT (booking_id) DO NOTHING;
        END IF;
        
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
    `);
    console.log('✅ Функция create_required_reviews создана');
    
    // 5. Создаем триггер
    console.log('\n5️⃣ Создаем триггер...');
    await pool.query(`
      DROP TRIGGER IF EXISTS trigger_create_required_reviews ON bookings;
      CREATE TRIGGER trigger_create_required_reviews
        AFTER UPDATE ON bookings
        FOR EACH ROW
        EXECUTE FUNCTION create_required_reviews();
    `);
    console.log('✅ Триггер создан');
    
    // 6. Создаем функцию для обновления рейтинга пользователя
    console.log('\n6️⃣ Создаем функцию для обновления рейтинга пользователя...');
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
            WHERE r.reviewed_id = NEW.reviewed_id
          ),
          total_reviews = (
            SELECT COUNT(*)
            FROM reviews r
            WHERE r.reviewed_id = NEW.reviewed_id
          ),
          updated_at = NOW()
        WHERE id = NEW.reviewed_id;
        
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
    
    // 8. Создаем представление для удобного получения отзывов
    console.log('\n8️⃣ Создаем представление для отзывов...');
    await pool.query(`
      CREATE OR REPLACE VIEW reviews_view AS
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
    console.log('✅ Представление reviews_view создано');
    
    // 9. Создаем представление для отслеживания необходимых отзывов
    console.log('\n9️⃣ Создаем представление для отслеживания необходимых отзывов...');
    await pool.query(`
      CREATE OR REPLACE VIEW pending_reviews_view AS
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
    
    console.log('\n🎉 Система обязательных отзывов успешно создана!');
    console.log('\n📋 Что было создано:');
    console.log('   ✅ Таблица reviews - для хранения отзывов');
    console.log('   ✅ Таблица required_reviews - для отслеживания обязательных отзывов');
    console.log('   ✅ Триггеры - для автоматического создания записей о необходимых отзывах');
    console.log('   ✅ Функции - для обновления рейтингов пользователей');
    console.log('   ✅ Представления - для удобного получения данных');
    console.log('   ✅ Индексы - для быстрой работы');
    
  } catch (error) {
    console.error('❌ Ошибка создания системы отзывов:', error);
  } finally {
    await pool.end();
  }
}

createReviewsSystem();
