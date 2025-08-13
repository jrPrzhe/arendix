const { Pool } = require('pg');
require('dotenv').config();

async function addViewsUniqueIndex() {
  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'arenda_platform',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
  });

  try {
    console.log('🔧 Добавляем уникальный индекс для просмотров...');
    
    // Добавляем уникальный индекс для предотвращения дублирования просмотров от одного IP в течение часа
    await pool.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS idx_product_views_unique_hourly 
      ON product_views(product_id, ip_address, DATE(viewed_at), EXTRACT(HOUR FROM viewed_at));
    `);
    
    console.log('✅ Уникальный индекс создан!');
    
  } catch (error) {
    console.error('❌ Ошибка создания индекса:', error);
  } finally {
    await pool.end();
  }
}

addViewsUniqueIndex();
