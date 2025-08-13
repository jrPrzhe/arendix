const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5433,
  database: process.env.DB_NAME || 'arenda_platform',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'admin',
});

async function checkUsersTable() {
  try {
    console.log('🔍 Проверяем структуру таблицы users...\n');
    
    // Получаем информацию о колонках таблицы users
    const columnsResult = await pool.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_name = 'users'
      ORDER BY ordinal_position
    `);
    
    console.log('📋 Колонки таблицы users:');
    columnsResult.rows.forEach((col, index) => {
      console.log(`  ${index + 1}. ${col.column_name} (${col.data_type}) ${col.is_nullable === 'YES' ? 'NULL' : 'NOT NULL'}`);
    });
    
    // Проверяем, есть ли колонка description
    const hasDescription = columnsResult.rows.some(col => col.column_name === 'description');
    console.log(`\n🔍 Колонка 'description': ${hasDescription ? '✅ ЕСТЬ' : '❌ ОТСУТСТВУЕТ'}`);
    
    // Проверяем, есть ли колонка total_reviews
    const hasTotalReviews = columnsResult.rows.some(col => col.column_name === 'total_reviews');
    console.log(`🔍 Колонка 'total_reviews': ${hasTotalReviews ? '✅ ЕСТЬ' : '❌ ОТСУТСТВУЕТ'}`);
    
    if (!hasDescription) {
      console.log('\n💡 Рекомендация: убрать u.description из SQL запроса');
    }
    
  } catch (error) {
    console.error('❌ Ошибка:', error);
  } finally {
    await pool.end();
  }
}

checkUsersTable();
