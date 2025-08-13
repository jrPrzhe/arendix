const { query } = require('./src/config/database');

async function debugSellerListQuery() {
  try {
    console.log('🔍 Детальная проверка SQL запроса для /seller/list...\n');
    
    // 1. Проверяем базовые условия
    console.log('1️⃣ Проверка базовых условий...');
    const baseConditionsResult = await query(`
      SELECT 
        id, 
        email, 
        first_name, 
        last_name, 
        role, 
        status, 
        email_verified
      FROM users 
      WHERE role = 'seller' AND status = 'active'
      ORDER BY email
    `);
    
    console.log(`✅ Пользователи с role='seller' AND status='active': ${baseConditionsResult.rows.length}`);
    baseConditionsResult.rows.forEach((user, index) => {
      console.log(`   ${index + 1}. ${user.first_name} ${user.last_name} (${user.email})`);
    });
    
    // 2. Проверяем, есть ли у каждого продавца активные товары
    console.log('\n2️⃣ Проверка активных товаров для каждого продавца...');
    for (const user of baseConditionsResult.rows) {
      const productsResult = await query(`
        SELECT COUNT(*) as count
        FROM products 
        WHERE seller_id = $1 AND status = 'active'
      `, [user.id]);
      
      const activeProducts = productsResult.rows[0].count;
      console.log(`   ${user.first_name} ${user.last_name}: ${activeProducts} активных товаров`);
      
      if (user.email === 'topbloggirs@gmail.com') {
        console.log(`   🔍 НАШ ПРОДАВЕЦ: ${activeProducts} активных товаров`);
      }
    }
    
    // 3. Проверяем полный запрос как в маршруте
    console.log('\n3️⃣ Проверка полного запроса как в маршруте...');
    const fullQueryResult = await query(`
      SELECT 
        u.id,
        u.first_name,
        u.last_name,
        CONCAT(u.first_name, ' ', u.last_name) as name,
        u.bio as description,
        u.rating,
        u.total_reviews as reviews_count,
        u.created_at,
        u.city,
        u.address,
        u.phone,
        u.email,
        u.avatar_url,
        u.status as is_active,
        u.identity_verified as verified,
        (SELECT COUNT(*) FROM products WHERE seller_id = u.id AND status = 'active') as products_count,
        (SELECT COUNT(*) FROM bookings b 
         JOIN products p ON b.product_id = p.id 
         WHERE p.seller_id = u.id AND b.status = 'completed') as completed_orders,
        (SELECT COALESCE(AVG(r.rating), 0) FROM reviews r WHERE r.reviewed_id = u.id) as avg_rating
      FROM users u
      WHERE u.role = 'seller' AND u.status = 'active'
      ORDER BY u.rating DESC, u.created_at DESC
      LIMIT 20
    `);
    
    console.log(`✅ Полный запрос вернул: ${fullQueryResult.rows.length} продавцов`);
    
    // Проверяем, есть ли наш продавец в результате
    const ourSeller = fullQueryResult.rows.find(s => s.email === 'topbloggirs@gmail.com');
    if (ourSeller) {
      console.log('\n✅ Наш продавец найден в полном запросе!');
      console.log(`   ID: ${ourSeller.id}`);
      console.log(`   Активных товаров: ${ourSeller.products_count}`);
      console.log(`   Рейтинг: ${ourSeller.rating}`);
    } else {
      console.log('\n❌ Наш продавец НЕ найден в полном запросе!');
      
      // Проверяем, почему он не попал в результат
      console.log('\n4️⃣ Анализ причин исключения...');
      
      // Проверяем подзапрос products_count
      const productsCountResult = await query(`
        SELECT COUNT(*) as count
        FROM products 
        WHERE seller_id = $1 AND status = 'active'
      `, ['92896506-1201-4518-8b43-e566132bb080']);
      
      console.log(`   Подзапрос products_count: ${productsCountResult.rows[0].count}`);
      
      // Проверяем подзапрос completed_orders
      const completedOrdersResult = await query(`
        SELECT COUNT(*) as count
        FROM bookings b 
        JOIN products p ON b.product_id = p.id 
        WHERE p.seller_id = $1 AND b.status = 'completed'
      `, ['92896506-1201-4518-8b43-e566132bb080']);
      
      console.log(`   Подзапрос completed_orders: ${completedOrdersResult.rows[0].count}`);
      
      // Проверяем подзапрос avg_rating
      const avgRatingResult = await query(`
        SELECT COALESCE(AVG(rating), 0) as avg_rating
        FROM reviews 
        WHERE reviewed_id = $1
      `, ['92896506-1201-4518-8b43-e566132bb080']);
      
      console.log(`   Подзапрос avg_rating: ${avgRatingResult.rows[0].avg_rating}`);
    }
    
    // 5. Проверяем сортировку
    console.log('\n5️⃣ Проверка сортировки...');
    const sortedSellers = fullQueryResult.rows.slice(0, 5);
    console.log('Первые 5 продавцов по рейтингу:');
    sortedSellers.forEach((seller, index) => {
      console.log(`   ${index + 1}. ${seller.first_name} ${seller.last_name} - рейтинг: ${seller.rating}`);
    });
    
    console.log('\n✅ Диагностика завершена');
    
  } catch (error) {
    console.error('❌ Ошибка диагностики:', error.message);
  }
}

debugSellerListQuery();
