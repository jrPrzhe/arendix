const { Pool } = require('pg');
require('dotenv').config();

async function recreateViewsTable() {
  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'arenda_platform',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
  });

  try {
    console.log('🔧 Пересоздаем таблицу product_views...');
    
    // Удаляем старую таблицу
    await pool.query('DROP TABLE IF EXISTS product_views CASCADE');
    console.log('   ✅ Старая таблица удалена');
    
    // Создаем новую таблицу с правильной структурой
    await pool.query(`
      CREATE TABLE product_views (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        viewer_ip INET NOT NULL,
        viewer_user_agent TEXT,
        viewer_session_id VARCHAR(255),
        view_date DATE NOT NULL DEFAULT CURRENT_DATE,
        view_hour INTEGER NOT NULL DEFAULT EXTRACT(HOUR FROM NOW()),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        
        UNIQUE(product_id, viewer_ip, view_date, view_hour)
      );
    `);
    console.log('   ✅ Новая таблица создана');
    
    // Создаем индексы
    await pool.query(`
      CREATE INDEX idx_product_views_product_id ON product_views(product_id);
      CREATE INDEX idx_product_views_date ON product_views(view_date);
      CREATE INDEX idx_product_views_ip_date ON product_views(viewer_ip, view_date);
    `);
    console.log('   ✅ Индексы созданы');
    
    console.log('\n✅ Таблица product_views пересоздана!');
    
  } catch (error) {
    console.error('❌ Ошибка пересоздания:', error);
  } finally {
    await pool.end();
  }
}

recreateViewsTable();
