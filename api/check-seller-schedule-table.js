const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5433,
  database: process.env.DB_NAME || 'arenda_platform',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'admin',
});

async function checkSellerScheduleTable() {
  try {
    console.log('🔍 Проверяем существование таблицы seller_schedule...\n');
    
    // Проверяем, существует ли таблица
    const tableExists = await pool.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'seller_schedule'
      );
    `);
    
    if (tableExists.rows[0].exists) {
      console.log('✅ Таблица seller_schedule существует');
      
      // Получаем информацию о колонках
      const columnsResult = await pool.query(`
        SELECT column_name, data_type, is_nullable
        FROM information_schema.columns 
        WHERE table_name = 'seller_schedule'
        ORDER BY ordinal_position
      `);
      
      console.log('\n📋 Колонки таблицы seller_schedule:');
      columnsResult.rows.forEach((col, index) => {
        console.log(`  ${index + 1}. ${col.column_name} (${col.data_type}) ${col.is_nullable === 'YES' ? 'NULL' : 'NOT NULL'}`);
      });
      
    } else {
      console.log('❌ Таблица seller_schedule НЕ существует');
      console.log('💡 Рекомендация: создать таблицу или убрать JOIN с ней');
    }
    
  } catch (error) {
    console.error('❌ Ошибка:', error);
  } finally {
    await pool.end();
  }
}

checkSellerScheduleTable();
