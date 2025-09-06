const { query } = require('./api/src/config/database');

async function debugSellerQuery() {
  try {
    console.log('🔍 Отладка запроса продавца...\n');
    
    const sellerId = 'a1a1bc22-e1c8-4269-b6d9-adbf03118afb';
    
    // Проверяем, существует ли продавец
    const sellerCheck = await query(`
      SELECT id, first_name, last_name, email, role
      FROM users 
      WHERE id = $1
    `, [sellerId]);
    
    console.log('👤 Проверка продавца:');
    if (sellerCheck.rows.length > 0) {
      console.log('✅ Продавец найден:', sellerCheck.rows[0]);
    } else {
      console.log('❌ Продавец не найден');
      return;
    }
    
    // Проверяем основной запрос
    console.log('\n📋 Основной запрос продавца:');
    const sellerResult = await query(`
      SELECT 
        u.id,
        u.first_name,
        u.last_name,
        u.email,
        u.phone,
        u.rating,
        u.total_reviews,
        u.created_at,
        COUNT(DISTINCT p.id) as total_products,
        COUNT(DISTINCT CASE WHEN p.status = 'active' THEN p.id END) as active_products,
        COUNT(DISTINCT b.id) as total_bookings,
        COUNT(DISTINCT CASE WHEN b.status = 'completed' THEN b.id END) as completed_bookings,
        COALESCE(SUM(CASE WHEN b.status = 'completed' THEN b.total_amount ELSE 0 END), 0) as total_revenue
      FROM users u
      LEFT JOIN products p ON u.id = p.seller_id
      LEFT JOIN bookings b ON p.id = b.product_id
      WHERE u.id = $1 AND u.role = 'seller'
      GROUP BY u.id, u.first_name, u.last_name, u.email, u.phone, u.rating, u.total_reviews, u.created_at
    `, [sellerId]);
    
    if (sellerResult.rows.length > 0) {
      console.log('✅ Основной запрос успешен:', sellerResult.rows[0]);
    } else {
      console.log('❌ Основной запрос не вернул данных');
    }
    
    // Проверяем баннер
    console.log('\n🎨 Проверка баннера:');
    const bannerResult = await query(`
      SELECT banner_image_url, banner_title, banner_subtitle, banner_button_text, banner_button_url
      FROM seller_banners
      WHERE seller_id = $1 AND is_active = true
      LIMIT 1
    `, [sellerId]);
    
    if (bannerResult.rows.length > 0) {
      console.log('✅ Баннер найден:', bannerResult.rows[0]);
    } else {
      console.log('❌ Баннер не найден');
    }
    
  } catch (error) {
    console.error('❌ Ошибка:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    process.exit(0);
  }
}

debugSellerQuery();













