const { query } = require('./api/src/config/database');

async function debugVerifiedSellersImages() {
  try {
    console.log('🔍 Проверяем изображения верифицированных продавцов...\n');
    
    // Получаем верифицированных продавцов с их изображениями
    const sellersResult = await query(`
      SELECT 
        u.id,
        u.first_name,
        u.last_name,
        u.store_name,
        COALESCE(u.store_name, CONCAT(u.first_name, ' ', u.last_name)) as name,
        u.avatar_url,
        u.store_verified,
        CASE 
          WHEN sb.banner_image_url IS NOT NULL THEN sb.banner_image_url
          ELSE NULL 
        END as primary_image,
        sb.banner_image_url,
        sb.is_active as banner_active
      FROM users u
      LEFT JOIN seller_banners sb ON u.id = sb.seller_id AND sb.is_active = true
      WHERE u.role = 'seller' AND u.status = 'active' AND u.store_verified = true
      ORDER BY u.created_at DESC
      LIMIT 10
    `);

    console.log(`✅ Найдено верифицированных продавцов: ${sellersResult.rows.length}\n`);
    
    sellersResult.rows.forEach((seller, index) => {
      console.log(`${index + 1}. ${seller.name} (ID: ${seller.id.substring(0, 8)}...)`);
      console.log(`   - Avatar URL: ${seller.avatar_url || 'НЕТ'}`);
      console.log(`   - Primary Image: ${seller.primary_image || 'НЕТ'}`);
      console.log(`   - Banner URL: ${seller.banner_image_url || 'НЕТ'}`);
      console.log(`   - Banner Active: ${seller.banner_active || 'НЕТ'}`);
      console.log('');
    });
    
    // Проверяем, есть ли вообще файлы изображений
    console.log('\n🔍 Проверяем существующие баннеры в таблице seller_banners:');
    const bannersResult = await query(`
      SELECT sb.seller_id, sb.banner_image_url, sb.is_active, u.store_name
      FROM seller_banners sb
      JOIN users u ON sb.seller_id = u.id
      WHERE u.store_verified = true
      ORDER BY sb.created_at DESC
      LIMIT 10
    `);
    
    console.log(`Найдено баннеров: ${bannersResult.rows.length}`);
    bannersResult.rows.forEach((banner, index) => {
      console.log(`${index + 1}. ${banner.store_name} - ${banner.banner_image_url} (активен: ${banner.is_active})`);
    });
    
  } catch (error) {
    console.error('❌ Ошибка:', error);
  } finally {
    process.exit(0);
  }
}

debugVerifiedSellersImages();
