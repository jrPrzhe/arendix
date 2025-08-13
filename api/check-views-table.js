const { Pool } = require('pg');
require('dotenv').config();

async function checkViewsTable() {
  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'arenda_platform',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
  });

  try {
    console.log('🔍 Проверяем структуру таблицы product_views...');
    
    // Получаем информацию о колонках
    const columnsResult = await pool.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'product_views'
      ORDER BY ordinal_position;
    `);
    
    console.log('📋 Колонки таблицы product_views:');
    columnsResult.rows.forEach(col => {
      console.log(`   - ${col.column_name}: ${col.data_type} (nullable: ${col.is_nullable})`);
    });
    
    // Проверяем индексы
    const indexesResult = await pool.query(`
      SELECT indexname, indexdef
      FROM pg_indexes
      WHERE tablename = 'product_views';
    `);
    
    console.log('\n🔗 Индексы таблицы product_views:');
    indexesResult.rows.forEach(idx => {
      console.log(`   - ${idx.indexname}: ${idx.indexdef}`);
    });
    
  } catch (error) {
    console.error('❌ Ошибка проверки таблицы:', error);
  } finally {
    await pool.end();
  }
}

checkViewsTable();
