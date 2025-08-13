const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5433,
  database: process.env.DB_NAME || 'arenda_platform',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'admin',
});

async function checkSellerBannersTable() {
  try {
    console.log('🔍 Проверяем существование таблицы seller_banners...\n');
    
    // Проверяем, существует ли таблица
    const tableExists = await pool.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'seller_banners'
      );
    `);
    
    if (tableExists.rows[0].exists) {
      console.log('✅ Таблица seller_banners существует');
      
      // Получаем информацию о колонках
      const columnsResult = await pool.query(`
        SELECT column_name, data_type, is_nullable
        FROM information_schema.columns 
        WHERE table_name = 'seller_banners'
        ORDER BY ordinal_position
      `);
      
      console.log('\n📋 Колонки таблицы seller_banners:');
      columnsResult.rows.forEach((col, index) => {
        console.log(`  ${index + 1}. ${col.column_name} (${col.data_type}) ${col.is_nullable === 'YES' ? 'NULL' : 'NOT NULL'}`);
      });
      
    } else {
      console.log('❌ Таблица seller_banners НЕ существует');
      console.log('💡 Рекомендация: убрать LEFT JOIN с seller_banners из SQL запроса');
    }
    
  } catch (error) {
    console.error('❌ Ошибка:', error);
  } finally {
    await pool.end();
  }
}

checkSellerBannersTable();
