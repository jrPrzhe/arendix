const { Pool } = require('pg');
require('dotenv').config();

async function fixViewAnalytics() {
  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'arenda_platform',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
  });

  try {
    console.log('🔧 Исправляем таблицу view_analytics...');
    
    // Добавляем уникальное ограничение для ON CONFLICT
    await pool.query(`
      ALTER TABLE view_analytics 
      ADD CONSTRAINT view_analytics_unique 
      UNIQUE (ip_address, user_agent, view_type);
    `);
    console.log('   ✅ Уникальное ограничение добавлено');
    
    // Добавляем недостающие индексы
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_view_analytics_ip ON view_analytics(ip_address);
      CREATE INDEX IF NOT EXISTS idx_view_analytics_suspicious ON view_analytics(is_suspicious);
    `);
    console.log('   ✅ Индексы созданы');
    
    console.log('\n✅ Таблица view_analytics исправлена!');
    
  } catch (error) {
    console.error('❌ Ошибка исправления:', error);
  } finally {
    await pool.end();
  }
}

fixViewAnalytics();
