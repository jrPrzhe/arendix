const { Pool } = require('pg');
require('dotenv').config();

async function fixViewsSystem() {
  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'arenda_platform',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
  });

  try {
    console.log('🔧 Исправляем систему просмотров...');
    
    // Создаем недостающие таблицы
    console.log('\n1️⃣ Создаем недостающие таблицы...');
    
    // Таблица просмотров магазинов
    await pool.query(`
      CREATE TABLE IF NOT EXISTS seller_views (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        seller_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        viewer_ip INET NOT NULL,
        viewer_user_agent TEXT,
        viewer_session_id VARCHAR(255),
        view_date DATE NOT NULL DEFAULT CURRENT_DATE,
        view_hour INTEGER NOT NULL DEFAULT EXTRACT(HOUR FROM NOW()),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        
        UNIQUE(seller_id, viewer_ip, view_date, view_hour)
      );
    `);
    console.log('   ✅ Таблица seller_views создана');
    
    // Таблица аналитики просмотров
    await pool.query(`
      CREATE TABLE IF NOT EXISTS view_analytics (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        ip_address INET NOT NULL,
        user_agent TEXT,
        view_type VARCHAR(20) NOT NULL,
        views_count INTEGER DEFAULT 1,
        first_view_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        last_view_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        is_suspicious BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `);
    console.log('   ✅ Таблица view_analytics создана');
    
    console.log('\n✅ Система просмотров исправлена!');
    
  } catch (error) {
    console.error('❌ Ошибка исправления:', error);
  } finally {
    await pool.end();
  }
}

fixViewsSystem();
