const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5433,
  database: process.env.DB_NAME || 'arenda_platform',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'admin',
});

async function checkSellerBannersIsActive() {
  try {
    console.log('🔍 Проверяем наличие колонки is_active в таблице seller_banners...\n');
    
    // Проверяем, есть ли колонка is_active
    const hasIsActive = await pool.query(`
      SELECT column_name
      FROM information_schema.columns 
      WHERE table_name = 'seller_banners' AND column_name = 'is_active'
    `);
    
    if (hasIsActive.rows.length > 0) {
      console.log('✅ Колонка is_active существует');
    } else {
      console.log('❌ Колонка is_active НЕ существует');
      console.log('💡 Рекомендация: убрать условие AND sb.is_active = true из SQL запроса');
    }
    
  } catch (error) {
    console.error('❌ Ошибка:', error);
  } finally {
    await pool.end();
  }
}

checkSellerBannersIsActive();
