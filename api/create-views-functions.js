const { Pool } = require('pg');
require('dotenv').config();

async function createViewsFunctions() {
  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'arenda_platform',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
  });

  try {
    console.log('🔧 Создаем функции просмотров...');
    
    // Функция для безопасного добавления просмотра товара
    console.log('\n1️⃣ Создаем функцию add_product_view_safe...');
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
        v_views_in_hour INTEGER;
        v_is_suspicious BOOLEAN := FALSE;
      BEGIN
        -- Проверяем количество просмотров с этого IP за последний час
        SELECT COUNT(*) INTO v_views_in_hour
        FROM product_views 
        WHERE viewer_ip = p_viewer_ip 
        AND view_date = v_view_date 
        AND view_hour = v_view_hour;
        
        -- Если больше 10 просмотров в час - подозрительно
        IF v_views_in_hour >= 10 THEN
          v_is_suspicious := TRUE;
        END IF;
        
        -- Обновляем аналитику
        INSERT INTO view_analytics (ip_address, user_agent, view_type, views_count, is_suspicious)
        VALUES (p_viewer_ip, p_user_agent, 'product', 1, v_is_suspicious)
        ON CONFLICT (ip_address, user_agent, view_type) 
        DO UPDATE SET 
          views_count = view_analytics.views_count + 1,
          last_view_at = NOW(),
          is_suspicious = GREATEST(view_analytics.is_suspicious, v_is_suspicious);
        
        -- Добавляем просмотр только если не превышен лимит
        IF v_views_in_hour < 20 THEN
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
        ELSE
          RETURN FALSE;
        END IF;
      END;
      $$ LANGUAGE plpgsql;
    `);
    console.log('   ✅ Функция add_product_view_safe создана');
    
    // Функция для получения статистики просмотров товара
    console.log('\n2️⃣ Создаем функцию get_product_views_stats...');
    await pool.query(`
      CREATE OR REPLACE FUNCTION get_product_views_stats(p_product_id UUID)
      RETURNS TABLE(
        total_views BIGINT,
        unique_views BIGINT,
        today_views BIGINT,
        week_views BIGINT,
        month_views BIGINT
      ) AS $$
      BEGIN
        RETURN QUERY
        SELECT 
          (SELECT COUNT(*) FROM product_views WHERE product_id = p_product_id) as total_views,
          (SELECT COUNT(DISTINCT viewer_ip) FROM product_views WHERE product_id = p_product_id) as unique_views,
          (SELECT COUNT(*) FROM product_views WHERE product_id = p_product_id AND view_date = CURRENT_DATE) as today_views,
          (SELECT COUNT(*) FROM product_views WHERE product_id = p_product_id AND view_date >= CURRENT_DATE - INTERVAL '7 days') as week_views,
          (SELECT COUNT(*) FROM product_views WHERE product_id = p_product_id AND view_date >= CURRENT_DATE - INTERVAL '30 days') as month_views;
      END;
      $$ LANGUAGE plpgsql;
    `);
    console.log('   ✅ Функция get_product_views_stats создана');
    
    console.log('\n✅ Функции просмотров созданы!');
    
  } catch (error) {
    console.error('❌ Ошибка создания функций:', error);
  } finally {
    await pool.end();
  }
}

createViewsFunctions();
