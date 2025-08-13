const { query } = require('./src/config/database.js');

async function debugStatsAPI() {
  try {
    console.log('🔍 Детальная отладка API статистики...\n');

    const testSellerId = '0a21b5fc-cd57-441d-983e-dbbfe6f62be1';
    console.log(`🎯 Тестируем с продавцом: ${testSellerId}\n`);

    // 1. Проверяем, существует ли продавец
    console.log('1. Проверка существования продавца:');
    try {
      const sellerCheck = await query(
        'SELECT id, email, role, first_name, last_name FROM users WHERE id = $1',
        [testSellerId]
      );
      
      if (sellerCheck.rows.length === 0) {
        console.log('   ❌ Продавец не найден');
        return;
      }
      
      const seller = sellerCheck.rows[0];
      console.log('   ✅ Продавец найден:', seller);
    } catch (error) {
      console.log('   ❌ Ошибка при проверке продавца:', error.message);
      return;
    }

    // 2. Проверяем таблицу products
    console.log('\n2. Проверка таблицы products:');
    try {
      const productsCheck = await query(
        'SELECT COUNT(*) as total, COUNT(CASE WHEN status = \'active\' THEN 1 END) as active FROM products WHERE seller_id = $1',
        [testSellerId]
      );
      
      console.log('   📦 Товары:', productsCheck.rows[0]);
    } catch (error) {
      console.log('   ❌ Ошибка при проверке товаров:', error.message);
    }

    // 3. Проверяем таблицу bookings
    console.log('\n3. Проверка таблицы bookings:');
    try {
      const bookingsCheck = await query(`
        SELECT 
          COUNT(*) as total,
          COUNT(CASE WHEN b.status = 'in_progress' THEN 1 END) as in_progress,
          COUNT(CASE WHEN b.status = 'completed' THEN 1 END) as completed,
          COUNT(CASE WHEN b.status = 'confirmed' THEN 1 END) as confirmed
        FROM bookings b
        JOIN products p ON b.product_id = p.id
        WHERE p.seller_id = $1
      `, [testSellerId]);
      
      console.log('   📋 Бронирования:', bookingsCheck.rows[0]);
    } catch (error) {
      console.log('   ❌ Ошибка при проверке бронирований:', error.message);
    }

    // 4. Тестируем каждый подзапрос отдельно
    console.log('\n4. Тестирование подзапросов статистики:');
    
    // 4.1 Общее количество товаров
    try {
      const totalProducts = await query(
        'SELECT COUNT(*) as count FROM products WHERE seller_id = $1',
        [testSellerId]
      );
      console.log('   📦 Общее количество товаров:', totalProducts.rows[0].count);
    } catch (error) {
      console.log('   ❌ Ошибка в подсчете товаров:', error.message);
    }

    // 4.2 Активные товары
    try {
      const activeProducts = await query(
        'SELECT COUNT(*) as count FROM products WHERE seller_id = $1 AND status = \'active\'',
        [testSellerId]
      );
      console.log('   ✅ Активные товары:', activeProducts.rows[0].count);
    } catch (error) {
      console.log('   ❌ Ошибка в подсчете активных товаров:', error.message);
    }

    // 4.3 Товары на модерации
    try {
      const pendingProducts = await query(
        'SELECT COUNT(*) as count FROM products WHERE seller_id = $1 AND status = \'moderation\'',
        [testSellerId]
      );
      console.log('   ⏳ Товары на модерации:', pendingProducts.rows[0].count);
    } catch (error) {
      console.log('   ❌ Ошибка в подсчете товаров на модерации:', error.message);
    }

    // 4.4 Общее количество заказов
    try {
      const totalOrders = await query(`
        SELECT COUNT(*) as count 
        FROM bookings b 
        JOIN products p ON b.product_id = p.id 
        WHERE p.seller_id = $1
      `, [testSellerId]);
      console.log('   📋 Общее количество заказов:', totalOrders.rows[0].count);
    } catch (error) {
      console.log('   ❌ Ошибка в подсчете заказов:', error.message);
    }

    // 4.5 Активные заказы
    try {
      const activeOrders = await query(`
        SELECT COUNT(*) as count 
        FROM bookings b 
        JOIN products p ON b.product_id = p.id 
        WHERE p.seller_id = $1 AND b.status = 'in_progress'
      `, [testSellerId]);
      console.log('   🔄 Активные заказы:', activeOrders.rows[0].count);
    } catch (error) {
      console.log('   ❌ Ошибка в подсчете активных заказов:', error.message);
    }

    // 4.6 Завершенные заказы
    try {
      const completedOrders = await query(`
        SELECT COUNT(*) as count 
        FROM bookings b 
        JOIN products p ON b.product_id = p.id 
        WHERE p.seller_id = $1 AND b.status = 'completed'
      `, [testSellerId]);
      console.log('   ✅ Завершенные заказы:', completedOrders.rows[0].count);
    } catch (error) {
      console.log('   ❌ Ошибка в подсчете завершенных заказов:', error.message);
    }

    // 4.7 Общий доход
    try {
      const totalRevenue = await query(`
        SELECT COALESCE(SUM(b.total_amount), 0) as revenue 
        FROM bookings b 
        JOIN products p ON b.product_id = p.id 
        WHERE p.seller_id = $1 AND b.status = 'completed'
      `, [testSellerId]);
      console.log('   💰 Общий доход:', totalRevenue.rows[0].revenue);
    } catch (error) {
      console.log('   ❌ Ошибка в подсчете дохода:', error.message);
    }

    // 4.8 Ожидающий доход
    try {
      const pendingRevenue = await query(`
        SELECT COALESCE(SUM(b.total_amount), 0) as revenue 
        FROM bookings b 
        JOIN products p ON b.product_id = p.id 
        WHERE p.seller_id = $1 AND b.status = 'confirmed'
      `, [testSellerId]);
      console.log('   ⏳ Ожидающий доход:', pendingRevenue.rows[0].revenue);
    } catch (error) {
      console.log('   ❌ Ошибка в подсчете ожидающего дохода:', error.message);
    }

    // 5. Тестируем полный запрос статистики
    console.log('\n5. Тестирование полного запроса статистики:');
    try {
      const fullStats = await query(`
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
      `, [testSellerId]);
      
      console.log('   ✅ Полный запрос выполнен успешно');
      console.log('   📊 Результат:', fullStats.rows[0]);
    } catch (error) {
      console.log('   ❌ Ошибка в полном запросе:', error.message);
      console.log('   📋 Детали ошибки:', error);
    }

    console.log('\n✅ Отладка завершена!');

  } catch (error) {
    console.error('❌ Общая ошибка:', error);
  } finally {
    process.exit(0);
  }
}

debugStatsAPI();
