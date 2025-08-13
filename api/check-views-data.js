const { Pool } = require('pg');
require('dotenv').config();

async function checkViewsData() {
  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'arenda_platform',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
  });

  try {
    console.log('🔍 Проверяем данные в таблице product_views...');
    
    const countResult = await pool.query('SELECT COUNT(*) as count FROM product_views');
    console.log(`Количество записей: ${countResult.rows[0].count}`);
    
    if (countResult.rows[0].count > 0) {
      const sampleResult = await pool.query('SELECT * FROM product_views LIMIT 3');
      console.log('\nПримеры записей:');
      sampleResult.rows.forEach((row, index) => {
        console.log(`  ${index + 1}:`, row);
      });
    }
    
  } catch (error) {
    console.error('❌ Ошибка:', error);
  } finally {
    await pool.end();
  }
}

checkViewsData();
