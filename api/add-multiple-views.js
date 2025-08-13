const { Pool } = require('pg');
require('dotenv').config();

async function addMultipleViews() {
  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5433,
    database: process.env.DB_NAME || 'arenda_platform',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
  });

  try {
    console.log('🔧 Добавляем несколько просмотров...\n');
    
    // Находим товар
    const productResult = await pool.query(`
      SELECT id, title, seller_id
      FROM products 
      WHERE status = 'active'
      LIMIT 1
    `);
    
    if (productResult.rows.length === 0) {
      console.log('❌ Товары не найдены');
      return;
    }
    
    const product = productResult.rows[0];
    console.log('📦 Найден товар:', product.title);
    
    // Добавляем просмотры с разных IP
    const ips = ['192.168.1.1', '192.168.1.2', '192.168.1.3', '10.0.0.1', '10.0.0.2'];
    const userAgents = [
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 14_7_1 like Mac OS X) AppleWebKit/605.1.15',
      'Mozilla/5.0 (Android 11; Mobile; rv:68.0) Gecko/68.0 Firefox/68.0'
    ];
    
    for (let i = 0; i < ips.length; i++) {
      try {
        const result = await pool.query(
          'SELECT add_product_view_safe($1, $2, $3, $4)',
          [product.id, ips[i], userAgents[i], `session_${i + 1}`]
        );
        
        if (result.rows[0].add_product_view_safe) {
          console.log(`✅ Добавлен просмотр с IP ${ips[i]}`);
        } else {
          console.log(`⚠️ Просмотр с IP ${ips[i]} не добавлен (возможно, превышен лимит)`);
        }
      } catch (error) {
        console.log(`❌ Ошибка добавления просмотра с IP ${ips[i]}:`, error.message);
      }
    }
    
    // Проверяем итоговую статистику
    console.log('\n📊 Проверяем итоговую статистику...');
    const statsResult = await pool.query('SELECT * FROM get_product_views_stats($1)', [product.id]);
    console.log('📈 Статистика товара:', statsResult.rows[0]);
    
    // Проверяем статистику продавца
    console.log('\n👤 Проверяем статистику продавца...');
    const sellerStatsResult = await pool.query('SELECT * FROM get_seller_views_stats($1)', [product.seller_id]);
    console.log('📊 Статистика продавца:', sellerStatsResult.rows[0]);
    
  } catch (error) {
    console.error('❌ Ошибка:', error);
  } finally {
    await pool.end();
  }
}

addMultipleViews();
