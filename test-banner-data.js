const { query } = require('./api/src/config/database');

async function checkBannerData() {
  try {
    console.log('🔍 Проверка данных баннера...\n');
    
    // Проверяем таблицу seller_banners
    const bannersResult = await query(`
      SELECT 
        seller_id,
        banner_image_url,
        banner_title,
        banner_subtitle,
        banner_button_text,
        banner_button_url,
        is_active
      FROM seller_banners
      LIMIT 5
    `);
    
    console.log('📋 Данные из таблицы seller_banners:');
    console.log('Количество записей:', bannersResult.rows.length);
    
    if (bannersResult.rows.length > 0) {
      bannersResult.rows.forEach((banner, index) => {
        console.log(`\nБаннер ${index + 1}:`);
        console.log('Seller ID:', banner.seller_id);
        console.log('Image URL:', banner.banner_image_url);
        console.log('Title:', banner.banner_title);
        console.log('Subtitle:', banner.banner_subtitle);
        console.log('Button Text:', banner.banner_button_text);
        console.log('Button URL:', banner.banner_button_url);
        console.log('Is Active:', banner.is_active);
      });
    } else {
      console.log('❌ Нет данных в таблице seller_banners');
    }
    
    // Проверяем конкретного продавца
    const sellerId = 'a1a1bc22-e1c8-4269-b6d9-adbf03118afb';
    const sellerBannerResult = await query(`
      SELECT 
        banner_image_url,
        banner_title,
        banner_subtitle,
        banner_button_text,
        banner_button_url,
        is_active
      FROM seller_banners
      WHERE seller_id = $1
    `, [sellerId]);
    
    console.log(`\n🎯 Баннер для продавца ${sellerId}:`);
    if (sellerBannerResult.rows.length > 0) {
      const banner = sellerBannerResult.rows[0];
      console.log('Image URL:', banner.banner_image_url);
      console.log('Title:', banner.banner_title);
      console.log('Is Active:', banner.is_active);
    } else {
      console.log('❌ Баннер не найден для этого продавца');
    }
    
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
  } finally {
    process.exit(0);
  }
}

checkBannerData();













