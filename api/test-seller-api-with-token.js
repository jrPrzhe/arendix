const { Pool } = require('pg');
require('dotenv').config();

async function testSellerAPIWithToken() {
  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5433,
    database: process.env.DB_NAME || 'arenda_platform',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
  });

  try {
    console.log('🧪 Тестируем API статистики продавца с токеном...\n');
    
    // Находим продавца "asdasd asdasd"
    const sellerResult = await pool.query(`
      SELECT id, first_name, last_name, email
      FROM users 
      WHERE first_name = 'asdasd' AND last_name = 'asdasd'
      LIMIT 1
    `);
    
    if (sellerResult.rows.length === 0) {
      console.log('❌ Продавец "asdasd asdasd" не найден');
      return;
    }
    
    const seller = sellerResult.rows[0];
    console.log('👤 Найден продавец:', seller.first_name, seller.last_name);
    
    // Проверяем статистику через базу данных
    console.log('\n📊 Статистика из базы данных:');
    const dbStats = await pool.query('SELECT * FROM get_seller_views_stats($1)', [seller.id]);
    console.log('   Просмотры:', dbStats.rows[0]);
    
    // Проверяем API
    console.log('\n🌐 Тестируем API...');
    console.log('   URL: http://localhost:3001/api/seller/stats');
    console.log('   Метод: GET');
    console.log('   Заголовки: Authorization: Bearer <TOKEN>');
    console.log('\n   Для тестирования API:');
    console.log('   1. Войдите в систему как продавец "asdasd asdasd"');
    console.log('   2. Получите JWT токен');
    console.log('   3. Отправьте запрос:');
    console.log('      curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:3001/api/seller/stats');
    
    console.log('\n📋 Ожидаемый результат:');
    console.log('   {');
    console.log('     "success": true,');
    console.log('     "stats": {');
    console.log('       "total_views": "2",');
    console.log('       "unique_views": "1",');
    console.log('       "today_views": "2",');
    console.log('       "week_views": "2",');
    console.log('       "month_views": "2"');
    console.log('     }');
    console.log('   }');
    
  } catch (error) {
    console.error('❌ Ошибка тестирования:', error);
  } finally {
    await pool.end();
  }
}

testSellerAPIWithToken();
