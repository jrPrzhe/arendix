const { query } = require('./api/src/config/database');

async function checkSellers() {
  try {
    console.log('🔍 Проверяем продавцов в системе...\n');
    
    const result = await query(`
      SELECT id, email, first_name, last_name, store_name, role 
      FROM users 
      WHERE role = 'seller' 
      ORDER BY created_at DESC
      LIMIT 20
    `);
    
    console.log('📊 Найденные продавцы:', result.rows.length);
    
    if (result.rows.length > 0) {
      result.rows.forEach((seller, i) => {
        console.log(`${i+1}. ${seller.email} - ${seller.store_name || 'Без названия'} (ID: ${seller.id})`);
      });
    } else {
      console.log('❌ Продавцы не найдены');
    }
    
    // Проверяем существующие банеры
    console.log('\n🎨 Проверяем существующие банеры...');
    const bannersResult = await query(`
      SELECT sb.seller_id, u.email, sb.banner_image_url, sb.is_active
      FROM seller_banners sb
      JOIN users u ON u.id = sb.seller_id
      WHERE u.role = 'seller'
      ORDER BY sb.created_at DESC
      LIMIT 10
    `);
    
    console.log('📋 Существующие банеры:', bannersResult.rows.length);
    bannersResult.rows.forEach((banner, i) => {
      console.log(`${i+1}. ${banner.email} - ${banner.banner_image_url ? 'Есть баннер' : 'Нет баннера'} (Активен: ${banner.is_active})`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
    process.exit(1);
  }
}

checkSellers();

