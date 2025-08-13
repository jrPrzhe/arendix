const { Pool } = require('pg');
require('dotenv').config();

async function createSellerStatsFunction() {
  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5433,
    database: process.env.DB_NAME || 'arenda_platform',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
  });

  try {
    console.log('🔧 Создаем функцию get_seller_views_stats...');
    
    // Функция для получения статистики просмотров магазина
    await pool.query(`
      CREATE OR REPLACE FUNCTION get_seller_views_stats(p_seller_id UUID)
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
          (SELECT COUNT(*) FROM product_views pv JOIN products p ON pv.product_id = p.id WHERE p.seller_id = p_seller_id) as total_views,
          (SELECT COUNT(DISTINCT pv.viewer_ip) FROM product_views pv JOIN products p ON pv.product_id = p.id WHERE p.seller_id = p_seller_id) as unique_views,
          (SELECT COUNT(*) FROM product_views pv JOIN products p ON pv.product_id = p.id WHERE p.seller_id = p_seller_id AND pv.view_date = CURRENT_DATE) as today_views,
          (SELECT COUNT(*) FROM product_views pv JOIN products p ON pv.product_id = p.id WHERE p.seller_id = p_seller_id AND pv.view_date >= CURRENT_DATE - INTERVAL '7 days') as week_views,
          (SELECT COUNT(*) FROM product_views pv JOIN products p ON pv.product_id = p.id WHERE p.seller_id = p_seller_id AND pv.view_date >= CURRENT_DATE - INTERVAL '30 days') as month_views;
      END;
      $$ LANGUAGE plpgsql;
    `);
    console.log('   ✅ Функция get_seller_views_stats создана');
    
    console.log('\n✅ Функция статистики для просмотров магазинов создана!');
    
  } catch (error) {
    console.error('❌ Ошибка создания функций:', error);
  } finally {
    await pool.end();
  }
}

createSellerStatsFunction();
