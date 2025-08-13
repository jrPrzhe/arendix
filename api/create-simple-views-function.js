const { Pool } = require('pg');
require('dotenv').config();

async function createSimpleViewsFunction() {
  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5433,
    database: process.env.DB_NAME || 'arenda_platform',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
  });

  try {
    console.log('🔧 Создаем упрощенную функцию add_product_view_safe...');
    
    // Упрощенная функция без сложной логики
    await pool.query(`
      CREATE OR REPLACE FUNCTION add_product_view_safe(
        p_product_id UUID,
        p_viewer_ip INET,
        p_user_agent TEXT DEFAULT NULL,
        p_session_id VARCHAR DEFAULT NULL
      ) RETURNS BOOLEAN AS $$
      DECLARE
        v_view_date DATE := CURRENT_DATE;
        v_view_hour INTEGER := EXTRACT(HOUR FROM NOW());
      BEGIN
        -- Просто добавляем просмотр
        INSERT INTO product_views (product_id, viewer_ip, viewer_user_agent, viewer_session_id, view_date, view_hour)
        VALUES (p_product_id, p_viewer_ip, p_user_agent, p_session_id, v_view_date, v_view_hour)
        ON CONFLICT (product_id, viewer_ip, view_date, view_hour) DO NOTHING;
        
        -- Обновляем счетчик просмотров в таблице товаров
        UPDATE products 
        SET views_count = (
          SELECT COUNT(DISTINCT viewer_ip) 
          FROM product_views 
          WHERE product_id = p_product_id
        )
        WHERE id = p_product_id;
        
        RETURN TRUE;
      END;
      $$ LANGUAGE plpgsql;
    `);
    console.log('   ✅ Упрощенная функция add_product_view_safe создана');
    
    console.log('\n✅ Функция создана!');
    
  } catch (error) {
    console.error('❌ Ошибка создания функции:', error);
  } finally {
    await pool.end();
  }
}

createSimpleViewsFunction();
