const { Pool } = require('pg');
require('dotenv').config();

async function createSellerViewsFunction() {
  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'arenda_platform',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
  });

  try {
    console.log('🔧 Создаем функцию add_seller_view_safe...');
    
    // Функция для безопасного добавления просмотра магазина
    await pool.query(`
      CREATE OR REPLACE FUNCTION add_seller_view_safe(
        p_seller_id UUID,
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
        FROM seller_views 
        WHERE viewer_ip = p_viewer_ip 
        AND view_date = v_view_date 
        AND view_hour = v_view_hour;
        
        -- Если больше 5 просмотров магазинов в час - подозрительно
        IF v_views_in_hour >= 5 THEN
          v_is_suspicious := TRUE;
        END IF;
        
        -- Обновляем аналитику
        INSERT INTO view_analytics (ip_address, user_agent, view_type, views_count, is_suspicious)
        VALUES (p_viewer_ip, p_user_agent, 'seller', 1, v_is_suspicious)
        ON CONFLICT (ip_address, user_agent, view_type) 
        DO UPDATE SET 
          views_count = view_analytics.views_count + 1,
          last_view_at = NOW(),
          is_suspicious = GREATEST(view_analytics.is_suspicious, v_is_suspicious);
        
        -- Добавляем просмотр только если не превышен лимит
        IF v_views_in_hour < 10 THEN
          INSERT INTO seller_views (seller_id, viewer_ip, viewer_user_agent, viewer_session_id, view_date, view_hour)
          VALUES (p_seller_id, p_viewer_ip, p_user_agent, p_session_id, v_view_date, v_view_hour)
          ON CONFLICT (seller_id, viewer_ip, view_date, view_hour) DO NOTHING;
          
          RETURN TRUE;
        ELSE
          RETURN FALSE;
        END IF;
      END;
      $$ LANGUAGE plpgsql;
    `);
    console.log('   ✅ Функция add_seller_view_safe создана');
    
    console.log('\n✅ Функция для просмотров магазинов создана!');
    
  } catch (error) {
    console.error('❌ Ошибка создания функций:', error);
  } finally {
    await pool.end();
  }
}

createSellerViewsFunction();
