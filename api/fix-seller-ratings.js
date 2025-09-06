const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5433,
  database: process.env.DB_NAME || 'arenda_platform',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'admin',
});

async function fixSellerRatings() {
  try {
    console.log('🔍 Проверяем и исправляем рейтинги продавцов...');
    
    // 1. Проверяем текущие рейтинги
    console.log('\n1️⃣ Проверяем текущие рейтинги продавцов...');
    const currentRatings = await pool.query(`
      SELECT 
        u.id,
        u.first_name,
        u.last_name,
        u.email,
        u.rating as current_rating,
        u.total_reviews as current_total_reviews,
        COUNT(r.id) as actual_reviews_count,
        ROUND(AVG(r.rating)::numeric, 2) as actual_rating
      FROM users u
      LEFT JOIN reviews_new r ON u.id = r.reviewed_id AND r.status = 'active'
      WHERE u.role = 'seller'
      GROUP BY u.id, u.first_name, u.last_name, u.email, u.rating, u.total_reviews
      ORDER BY u.rating DESC
      LIMIT 10
    `);
    
    console.log('📊 Текущие рейтинги продавцов:');
    currentRatings.rows.forEach((seller, index) => {
      console.log(`   ${index + 1}. ${seller.first_name} ${seller.last_name}`);
      console.log(`      Текущий рейтинг: ${seller.current_rating}`);
      console.log(`      Текущее количество отзывов: ${seller.current_total_reviews}`);
      console.log(`      Фактическое количество отзывов: ${seller.actual_reviews_count}`);
      console.log(`      Фактический рейтинг: ${seller.actual_rating}`);
      console.log(`      Разница: ${seller.actual_rating - seller.current_rating}`);
      console.log('');
    });
    
    // 2. Проверяем, есть ли отзывы в таблице reviews_new
    console.log('\n2️⃣ Проверяем таблицу reviews_new...');
    const reviewsCount = await pool.query('SELECT COUNT(*) FROM reviews_new');
    console.log(`📊 Общее количество отзывов в reviews_new: ${reviewsCount.rows[0].count}`);
    
    const activeReviewsCount = await pool.query("SELECT COUNT(*) FROM reviews_new WHERE status = 'active'");
    console.log(`📊 Активных отзывов: ${activeReviewsCount.rows[0].count}`);
    
    // 3. Проверяем структуру таблицы reviews_new
    console.log('\n3️⃣ Проверяем структуру таблицы reviews_new...');
    const tableStructure = await pool.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns
      WHERE table_name = 'reviews_new'
      ORDER BY ordinal_position
    `);
    
    console.log('📋 Структура таблицы reviews_new:');
    tableStructure.rows.forEach(column => {
      console.log(`   • ${column.column_name}: ${column.data_type} (nullable: ${column.is_nullable})`);
    });
    
    // 4. Проверяем триггеры
    console.log('\n4️⃣ Проверяем триггеры для обновления рейтинга...');
    const triggers = await pool.query(`
      SELECT 
        trigger_name,
        event_manipulation,
        event_object_table,
        action_statement
      FROM information_schema.triggers
      WHERE event_object_table = 'reviews_new'
    `);
    
    console.log('📋 Триггеры для таблицы reviews_new:');
    if (triggers.rows.length === 0) {
      console.log('   ⚠️ Триггеры не найдены!');
    } else {
      triggers.rows.forEach(trigger => {
        console.log(`   • ${trigger.trigger_name}: ${trigger.event_manipulation} ON ${trigger.event_object_table}`);
      });
    }
    
    // 5. Проверяем функции
    console.log('\n5️⃣ Проверяем функции для обновления рейтинга...');
    const functions = await pool.query(`
      SELECT 
        routine_name,
        routine_type,
        routine_definition
      FROM information_schema.routines
      WHERE routine_name LIKE '%rating%' AND routine_schema = 'public'
    `);
    
    console.log('📋 Функции для обновления рейтинга:');
    if (functions.rows.length === 0) {
      console.log('   ⚠️ Функции не найдены!');
    } else {
      functions.rows.forEach(func => {
        console.log(`   • ${func.routine_name} (${func.routine_type})`);
      });
    }
    
    // 6. Обновляем рейтинги вручную
    console.log('\n6️⃣ Обновляем рейтинги продавцов вручную...');
    const updateResult = await pool.query(`
      UPDATE users 
      SET 
        rating = (
          SELECT ROUND(AVG(r.rating)::numeric, 2)
          FROM reviews_new r
          WHERE r.reviewed_id = users.id AND r.status = 'active'
        ),
        total_reviews = (
          SELECT COUNT(*)
          FROM reviews_new r
          WHERE r.reviewed_id = users.id AND r.status = 'active'
        ),
        updated_at = NOW()
      WHERE role = 'seller'
    `);
    
    console.log(`✅ Обновлено ${updateResult.rowCount} продавцов`);
    
    // 7. Проверяем обновленные рейтинги
    console.log('\n7️⃣ Проверяем обновленные рейтинги...');
    const updatedRatings = await pool.query(`
      SELECT 
        u.id,
        u.first_name,
        u.last_name,
        u.email,
        u.rating as updated_rating,
        u.total_reviews as updated_total_reviews
      FROM users u
      WHERE u.role = 'seller'
      ORDER BY u.rating DESC
      LIMIT 10
    `);
    
    console.log('📊 Обновленные рейтинги продавцов:');
    updatedRatings.rows.forEach((seller, index) => {
      console.log(`   ${index + 1}. ${seller.first_name} ${seller.last_name}`);
      console.log(`      Обновленный рейтинг: ${seller.updated_rating}`);
      console.log(`      Обновленное количество отзывов: ${seller.updated_total_reviews}`);
    });
    
    console.log('\n🎉 Исправление рейтингов завершено!');
    
  } catch (error) {
    console.error('❌ Ошибка:', error);
  } finally {
    await pool.end();
  }
}

fixSellerRatings();







