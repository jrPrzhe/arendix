const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5433,
  database: process.env.DB_NAME || 'arenda_platform',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'admin',
});

async function checkProductsTable() {
  try {
    console.log('🔍 Проверяем структуру таблицы products...\n');
    
    // Получаем информацию о колонках таблицы products
    const columnsResult = await pool.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_name = 'products'
      ORDER BY ordinal_position
    `);
    
    console.log('📋 Колонки таблицы products:');
    columnsResult.rows.forEach((col, index) => {
      console.log(`  ${index + 1}. ${col.column_name} (${col.data_type}) ${col.is_nullable === 'YES' ? 'NULL' : 'NOT NULL'}`);
    });
    
    // Проверяем, есть ли нужные колонки
    const hasViewsCount = columnsResult.rows.some(col => col.column_name === 'views_count');
    const hasFavoritesCount = columnsResult.rows.some(col => col.column_name === 'favorites_count');
    
    console.log(`\n🔍 Колонка 'views_count': ${hasViewsCount ? '✅ ЕСТЬ' : '❌ ОТСУТСТВУЕТ'}`);
    console.log(`🔍 Колонка 'favorites_count': ${hasFavoritesCount ? '✅ ЕСТЬ' : '❌ ОТСУТСТВУЕТ'}`);
    
    if (!hasViewsCount || !hasFavoritesCount) {
      console.log('\n💡 Рекомендация: убрать эти колонки из SQL запроса или создать их');
    }
    
  } catch (error) {
    console.error('❌ Ошибка:', error);
  } finally {
    await pool.end();
  }
}

checkProductsTable();
