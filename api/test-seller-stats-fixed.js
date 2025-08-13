const { query } = require('./src/config/database');

async function testSellerStatsFixed() {
  try {
    console.log('🔧 Тестирование исправленного маршрута /seller/stats...\n');
    
    // Используем ID продавца topbloggirs@gmail.com
    const sellerId = '92896506-1201-4518-8b43-e566132bb080';
    console.log('🔍 Тестируем статистику для продавца:', sellerId);
    
    // 1. Тестируем исправленный запрос статистики просмотров
    console.log('\n1️⃣ Тестирование исправленной статистики просмотров...');
    try {
      const viewsResult = await query(`
        SELECT 
          COUNT(*) as total_views,
          COUNT(DISTINCT pv.viewer_ip) as unique_views,
          COUNT(CASE WHEN pv.view_date = CURRENT_DATE THEN 1 END) as today_views,
          COUNT(CASE WHEN pv.view_date >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as week_views,
          COUNT(CASE WHEN pv.view_date >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as month_views
        FROM product_views pv
        JOIN products p ON pv.product_id = p.id
        WHERE p.seller_id = $1
      `, [sellerId]);
      
      console.log('✅ Статистика просмотров получена успешно');
      console.log('Результат:', viewsResult.rows[0]);
      
    } catch (error) {
      console.log('❌ Ошибка статистики просмотров:', error.message);
    }
    
    // 2. Тестируем полный маршрут /seller/stats (имитируем)
    console.log('\n2️⃣ Тестирование полного маршрута /seller/stats...');
    
    try {
      // Основной запрос статистики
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
      
      console.log('✅ Основной запрос выполнен');
      
      // Статистика просмотров
      const viewsResult = await query(`
        SELECT 
          COUNT(*) as total_views,
          COUNT(DISTINCT pv.viewer_ip) as unique_views,
          COUNT(CASE WHEN pv.view_date = CURRENT_DATE THEN 1 END) as today_views,
          COUNT(CASE WHEN pv.view_date >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as week_views,
          COUNT(CASE WHEN pv.view_date >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as month_views
        FROM product_views pv
        JOIN products p ON pv.product_id = p.id
        WHERE p.seller_id = $1
      `, [sellerId]);
      
      console.log('✅ Статистика просмотров получена');
      
      // Месячная статистика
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
      
      console.log('✅ Месячная статистика получена');
      
      // Популярные товары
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
      
      console.log('✅ Популярные товары получены');
      
      // Формируем финальный ответ как в маршруте
      const finalResponse = {
        success: true,
        stats: {
          ...statsResult.rows[0],
          ...viewsResult.rows[0]
        },
        monthlyStats: monthlyStats.rows,
        topProducts: topProducts.rows
      };
      
      console.log('\n🎯 ФИНАЛЬНЫЙ ОТВЕТ:');
      console.log('Успех:', finalResponse.success);
      console.log('Статистика:', finalResponse.stats);
      console.log('Месячная статистика:', finalResponse.monthlyStats.length, 'дней');
      console.log('Популярные товары:', finalResponse.topProducts.length, 'товаров');
      
      // Проверяем, что все необходимые поля присутствуют
      const requiredStatsFields = [
        'total_products', 'active_products', 'pending_products',
        'total_orders', 'active_orders', 'completed_orders',
        'total_revenue', 'pending_revenue',
        'total_views', 'unique_views', 'today_views', 'week_views', 'month_views'
      ];
      
      const missingFields = requiredStatsFields.filter(field => 
        finalResponse.stats[field] === undefined
      );
      
      if (missingFields.length === 0) {
        console.log('✅ Все необходимые поля статистики присутствуют');
      } else {
        console.log('❌ Отсутствуют поля:', missingFields);
      }
      
    } catch (error) {
      console.log('❌ Ошибка в полном маршруте:', error.message);
    }
    
    console.log('\n✅ Тестирование исправленного маршрута завершено');
    
  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

testSellerStatsFixed();
