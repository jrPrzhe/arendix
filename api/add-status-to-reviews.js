const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5433,
  database: process.env.DB_NAME || 'arenda_platform',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'admin',
});

async function addStatusToReviews() {
  try {
    console.log('🔍 Добавляем колонку status в таблицу reviews_new...');
    
    // Проверяем, существует ли колонка status
    const checkColumn = await pool.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'reviews_new' AND column_name = 'status'
    `);
    
    if (checkColumn.rows.length > 0) {
      console.log('✅ Колонка status уже существует');
      return;
    }
    
    // Добавляем колонку status
    await pool.query(`
      ALTER TABLE reviews_new 
      ADD COLUMN status VARCHAR(20) DEFAULT 'active' 
      CHECK (status IN ('active', 'pending', 'rejected', 'hidden'))
    `);
    
    console.log('✅ Колонка status добавлена');
    
    // Создаем индекс для статуса
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_reviews_new_status ON reviews_new(status)
    `);
    
    console.log('✅ Индекс для статуса создан');
    
    // Обновляем существующие отзывы, устанавливая статус 'active'
    const updateResult = await pool.query(`
      UPDATE reviews_new 
      SET status = 'active' 
      WHERE status IS NULL
    `);
    
    console.log(`✅ Обновлено ${updateResult.rowCount} существующих отзывов`);
    
    console.log('\n🎉 Миграция завершена успешно!');
    
  } catch (error) {
    console.error('❌ Ошибка миграции:', error);
  } finally {
    await pool.end();
  }
}

addStatusToReviews();
