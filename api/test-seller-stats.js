const { query } = require('./src/config/database');

async function testSellerStats() {
  try {
    console.log('🔧 Тестирование маршрута /seller/stats...\n');
    
    // Используем ID продавца topbloggirs@gmail.com
    const sellerId = '92896506-1201-4518-8b43-e566132bb080';
    console.log('🔍 Тестируем статистику для продавца:', sellerId);
    
    // 1. Тестируем основной запрос статистики
    console.log('\n1️⃣ Тестирование основного запроса статистики...');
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
           WHERE p.seller_id = $1 AND b.status = 'completed') as total_revenue,
          (SELECT COALESCE(SUM(b.total_amount), 0) FROM bookings b 
           JOIN products p ON b.product_id = p.id 
           WHERE p.seller_id = $1 AND b.status = 'confirmed') as pending_revenue
      `, [sellerId]);
      
      console.log('✅ Основной запрос выполнен успешно');
      console.log('Результат:', statsResult.rows[0]);
      
    } catch (error) {
      console.log('❌ Ошибка основного запроса:', error.message);
      return;
    }
    
    // 2. Тестируем запрос статистики просмотров
    console.log('\n2️⃣ Тестирование статистики просмотров...');
    try {
      const viewsResult = await query(`
        SELECT 
          COUNT(*) as total_views,
          COUNT(DISTINCT pv.ip_address) as unique_views,
          COUNT(CASE WHEN DATE(pv.viewed_at) = CURRENT_DATE THEN 1 END) as today_views,
          COUNT(CASE WHEN pv.viewed_at >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as week_views,
          COUNT(CASE WHEN pv.viewed_at >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as month_views
        FROM product_views pv
        JOIN products p ON pv.product_id = p.id
        WHERE p.seller_id = $1
      `, [sellerId]);
      
      console.log('✅ Статистика просмотров получена успешно');
      console.log('Результат:', viewsResult.rows[0]);
      
    } catch (error) {
      console.log('❌ Ошибка статистики просмотров:', error.message);
      
      // Проверяем, существует ли таблица product_views
      try {
        const tableCheck = await query(`
          SELECT EXISTS (
            SELECT FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name = 'product_views'
          );
        `);
        
        if (tableCheck.rows[0].exists) {
          console.log('✅ Таблица product_views существует');
          
          // Проверяем структуру таблицы
          const structureCheck = await query(`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'product_views'
            ORDER BY ordinal_position
          `);
          
          console.log('Структура таблицы product_views:');
          structureCheck.rows.forEach(row => {
            console.log(`  - ${row.column_name}: ${row.data_type}`);
          });
        } else {
          console.log('❌ Таблица product_views не существует');
        }
      } catch (checkError) {
        console.log('❌ Ошибка проверки таблицы:', checkError.message);
      }
    }
    
    // 3. Тестируем месячную статистику
    console.log('\n3️⃣ Тестирование месячной статистики...');
    try {
      const monthlyStats = await query(`
        SELECT 
          DATE(b.created_at) as date,
          COUNT(b.id) as orders_count,
          COALESCE(SUM(b.total_amount), 0) as daily_revenue
        FROM bookings b
        JOIN products p ON b.product_id = p.id
        WHERE p.seller_id = $1 
          AND b.created_at >= NOW() - INTERVAL '30 days'
        GROUP BY DATE(b.created_at)
        ORDER BY date DESC
      `, [sellerId]);
      
      console.log('✅ Месячная статистика получена успешно');
      console.log(`Количество дней с данными: ${monthlyStats.rows.length}`);
      
    } catch (error) {
      console.log('❌ Ошибка месячной статистики:', error.message);
    }
    
    // 4. Тестируем популярные товары
    console.log('\n4️⃣ Тестирование популярных товаров...');
    try {
      const topProducts = await query(`
        SELECT 
          p.id,
          p.title,
          p.price_per_day,
          COUNT(b.id) as bookings_count,
          COALESCE(SUM(b.total_amount), 0) as revenue
        FROM products p
        LEFT JOIN bookings b ON p.id = b.product_id
        WHERE p.seller_id = $1 AND p.status = 'active'
        GROUP BY p.id, p.title, p.price_per_day
        ORDER BY bookings_count DESC
        LIMIT 5
      `, [sellerId]);
      
      console.log('✅ Популярные товары получены успешно');
      console.log(`Количество товаров: ${topProducts.rows.length}`);
      
      if (topProducts.rows.length > 0) {
        console.log('Первый товар:', topProducts.rows[0]);
      }
      
    } catch (error) {
      console.log('❌ Ошибка популярных товаров:', error.message);
    }
    
    // 5. Проверяем общую структуру данных
    console.log('\n5️⃣ Проверка структуры данных...');
    
    // Проверяем таблицу products
    try {
      const productsCheck = await query(`
        SELECT COUNT(*) as total, 
               COUNT(CASE WHEN status = 'active' THEN 1 END) as active,
               COUNT(CASE WHEN status = 'moderation' THEN 1 END) as moderation
        FROM products 
        WHERE seller_id = $1
      `, [sellerId]);
      
      console.log('✅ Товары продавца:');
      console.log(`   Всего: ${productsCheck.rows[0].total}`);
      console.log(`   Активных: ${productsCheck.rows[0].active}`);
      console.log(`   На модерации: ${productsCheck.rows[0].moderation}`);
      
    } catch (error) {
      console.log('❌ Ошибка проверки товаров:', error.message);
    }
    
    // Проверяем таблицу bookings
    try {
      const bookingsCheck = await query(`
        SELECT COUNT(*) as total,
               COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed,
               COUNT(CASE WHEN status = 'in_progress' THEN 1 END) as in_progress,
               COUNT(CASE WHEN status = 'confirmed' THEN 1 END) as confirmed
        FROM bookings b
        JOIN products p ON b.product_id = p.id
        WHERE p.seller_id = $1
      `, [sellerId]);
      
      console.log('✅ Заказы продавца:');
      console.log(`   Всего: ${bookingsCheck.rows[0].total}`);
      console.log(`   Завершенных: ${bookingsCheck.rows[0].completed}`);
      console.log(`   В процессе: ${bookingsCheck.rows[0].in_progress}`);
      console.log(`   Подтвержденных: ${bookingsCheck.rows[0].confirmed}`);
      
    } catch (error) {
      console.log('❌ Ошибка проверки заказов:', error.message);
    }
    
    console.log('\n✅ Тестирование завершено');
    
  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

testSellerStats();
