const { query } = require('./src/config/database');

async function debugSellerQuery() {
  try {
    console.log('🔍 Диагностика проблем с продавцом topbloggirs@gmail.com...\n');
    
    // 1. Проверяем, существует ли пользователь
    console.log('1️⃣ Поиск пользователя по email...');
    const userResult = await query(`
      SELECT 
        id, 
        email, 
        first_name, 
        last_name, 
        role, 
        status, 
        email_verified,
        rating,
        total_reviews
      FROM users 
      WHERE email = $1
    `, ['topbloggirs@gmail.com']);
    
    if (userResult.rows.length === 0) {
      console.log('❌ Пользователь с email topbloggirs@gmail.com не найден!');
      return;
    }
    
    const user = userResult.rows[0];
    console.log('✅ Пользователь найден:');
    console.log(`   ID: ${user.id}`);
    console.log(`   Имя: ${user.first_name} ${user.last_name}`);
    console.log(`   Роль: ${user.role}`);
    console.log(`   Статус: ${user.status}`);
    console.log(`   Email верифицирован: ${user.email_verified}`);
    console.log(`   Рейтинг: ${user.rating}`);
    console.log(`   Отзывов: ${user.total_reviews}`);
    
    // 2. Проверяем товары продавца
    console.log('\n2️⃣ Проверка товаров продавца...');
    const productsResult = await query(`
      SELECT 
        p.id, 
        p.title, 
        p.status, 
        p.created_at,
        (SELECT COUNT(*) FROM product_images WHERE product_id = p.id) as images_count
      FROM products p
      WHERE p.seller_id = $1
      ORDER BY p.created_at DESC
    `, [user.id]);
    
    console.log(`📦 Найдено товаров: ${productsResult.rows.length}`);
    if (productsResult.rows.length > 0) {
      console.log('Товары:');
      productsResult.rows.forEach((product, index) => {
        console.log(`   ${index + 1}. ${product.title} (${product.status}) - ${product.images_count} изображений`);
      });
    }
    
    // 3. Проверяем активные товары
    console.log('\n3️⃣ Проверка активных товаров...');
    const activeProductsResult = await query(`
      SELECT COUNT(*) as count
      FROM products 
      WHERE seller_id = $1 AND status = 'active'
    `, [user.id]);
    
    const activeCount = activeProductsResult.rows[0].count;
    console.log(`✅ Активных товаров: ${activeCount}`);
    
    // 4. Проверяем, почему продавец не отображается на главной странице
    console.log('\n4️⃣ Проверка условий отображения на главной странице...');
    
    // Проверяем, есть ли активные товары
    if (activeCount === 0) {
      console.log('❌ ПРОБЛЕМА: У продавца нет активных товаров!');
      console.log('   Это причина, почему магазин не отображается на главной странице.');
    }
    
    // Проверяем статус пользователя
    if (user.status !== 'active') {
      console.log('❌ ПРОБЛЕМА: Статус пользователя не "active"!');
      console.log(`   Текущий статус: ${user.status}`);
    }
    
    // Проверяем роль
    if (user.role !== 'seller') {
      console.log('❌ ПРОБЛЕМА: Роль пользователя не "seller"!');
      console.log(`   Текущая роль: ${user.role}`);
    }
    
    // 5. Проверяем статистику для панели продавца
    console.log('\n5️⃣ Проверка статистики для панели продавца...');
    
    try {
      const statsResult = await query(`
        SELECT 
          (SELECT COUNT(*) FROM products WHERE seller_id = $1) as total_products,
          (SELECT COUNT(*) FROM products WHERE seller_id = $1 AND status = 'active') as active_products,
          (SELECT COUNT(*) FROM products WHERE seller_id = $1 AND status = 'moderation') as pending_products,
          (SELECT COUNT(*) FROM bookings b 
           JOIN products p ON b.product_id = p.id 
           WHERE p.seller_id = $1) as total_orders,
          (SELECT COUNT(*) FROM bookings b 
           JOIN products p ON b.product_id = p.id 
           WHERE p.seller_id = $1 AND b.status = 'in_progress') as active_orders,
          (SELECT COUNT(*) FROM bookings b 
           JOIN products p ON b.product_id = p.id 
           WHERE p.seller_id = $1 AND b.status = 'completed') as completed_orders,
          (SELECT COALESCE(SUM(b.total_amount), 0) FROM bookings b 
           JOIN products p ON b.product_id = p.id 
           WHERE p.seller_id = $1 AND b.status = 'completed') as total_revenue
      `, [user.id]);
      
      console.log('✅ Статистика получена успешно:');
      console.log(`   Всего товаров: ${statsResult.rows[0].total_products}`);
      console.log(`   Активных товаров: ${statsResult.rows[0].active_products}`);
      console.log(`   Ожидающих модерации: ${statsResult.rows[0].pending_products}`);
      console.log(`   Всего заказов: ${statsResult.rows[0].total_orders}`);
      console.log(`   Активных заказов: ${statsResult.rows[0].active_orders}`);
      console.log(`   Завершенных заказов: ${statsResult.rows[0].completed_orders}`);
      console.log(`   Общая выручка: ${statsResult.rows[0].total_revenue} ₽`);
      
    } catch (statsError) {
      console.log('❌ Ошибка получения статистики:', statsError.message);
    }
    
    // 6. Рекомендации по исправлению
    console.log('\n6️⃣ РЕКОМЕНДАЦИИ ПО ИСПРАВЛЕНИЮ:');
    
    if (activeCount === 0) {
      console.log('   🔧 Создать хотя бы один активный товар для продавца');
    }
    
    if (user.status !== 'active') {
      console.log('   🔧 Изменить статус пользователя на "active"');
    }
    
    if (user.role !== 'seller') {
      console.log('   🔧 Изменить роль пользователя на "seller"');
    }
    
    console.log('\n✅ Диагностика завершена');
    
  } catch (error) {
    console.error('❌ Ошибка диагностики:', error.message);
  }
}

debugSellerQuery();
