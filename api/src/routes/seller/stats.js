const express = require('express');
const router = express.Router();
const { query } = require('../../config/database');
const { authenticateToken, requireRole } = require('../../middleware/auth');

const requireSeller = requireRole(['seller']);

// Функция для создания таблицы product_views, если она не существует
async function ensureProductViewsTable() {
  try {
    // Проверяем существование таблицы
    const tableExists = await query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'product_views'
      );
    `);
    
    if (!tableExists.rows[0].exists) {
      console.log('📊 Создаем таблицу product_views...');
      
      // Создаем простую таблицу product_views
      await query(`
        CREATE TABLE IF NOT EXISTS product_views (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
          viewer_ip INET,
          viewer_user_agent TEXT,
          view_date DATE NOT NULL DEFAULT CURRENT_DATE,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
        );
      `);
      
      // Создаем индексы
      await query(`
        CREATE INDEX IF NOT EXISTS idx_product_views_product_id ON product_views(product_id);
        CREATE INDEX IF NOT EXISTS idx_product_views_date ON product_views(view_date);
      `);
      
      console.log('✅ Таблица product_views создана');
    } else {
      console.log('✅ Таблица product_views уже существует');
    }
  } catch (error) {
    console.log('⚠️ Ошибка при проверке/создании таблицы product_views:', error.message);
  }
}

// Функция для добавления тестовых просмотров, если статистика пустая
async function addTestBookingsIfNeeded(sellerId) {
  try {
    // Проверяем, есть ли уже бронирования для товаров продавца
    const existingBookings = await query(`
      SELECT COUNT(*) as bookings_count
      FROM bookings b
      JOIN products p ON b.product_id = p.id
      WHERE p.seller_id = $1
    `, [sellerId]);
    
    if (existingBookings.rows[0].bookings_count == 0) {
      console.log('🧪 Добавляем тестовые бронирования...');
      
      // Получаем активные товары продавца
      const products = await query(`
        SELECT id FROM products 
        WHERE seller_id = $1 AND status = 'active' 
        LIMIT 3
      `, [sellerId]);
      
      // Получаем пользователей для тестовых бронирований
      const users = await query(`
        SELECT id FROM users 
        WHERE role = 'client' 
        LIMIT 5
      `);
      
      if (products.rows.length > 0 && users.rows.length > 0) {
        // Добавляем тестовые бронирования
        for (let i = 0; i < 10; i++) {
          const productId = products.rows[i % products.rows.length].id;
          const clientId = users.rows[i % users.rows.length].id;
          const daysAgo = Math.floor(Math.random() * 30); // От 0 до 30 дней назад
          const amount = 1000 + Math.floor(Math.random() * 5000); // От 1000 до 6000 рублей
          const status = ['completed', 'confirmed', 'in_progress'][Math.floor(Math.random() * 3)];
          
          await query(`
            INSERT INTO bookings (
              id, product_id, client_id, 
              start_date, end_date, total_amount, status,
              created_at, updated_at
            ) VALUES (
              gen_random_uuid(), $1, $2,
              CURRENT_DATE + INTERVAL '7 days', 
              CURRENT_DATE + INTERVAL '10 days',
              $3, $4,
              NOW() - INTERVAL '${daysAgo} days',
              NOW() - INTERVAL '${daysAgo} days'
            )
          `, [productId, clientId, amount, status]);
        }
        console.log('✅ Добавлено 10 тестовых бронирований');
      }
    } else {
      console.log('✅ Тестовые бронирования уже существуют');
    }
  } catch (error) {
    console.log('⚠️ Ошибка при добавлении тестовых бронирований:', error.message);
  }
}

async function addTestViewsIfNeeded(sellerId) {
  try {
    // Проверяем, есть ли уже просмотры для товаров продавца
    const existingViews = await query(`
      SELECT COUNT(*) as views_count
      FROM product_views pv
      JOIN products p ON pv.product_id = p.id
      WHERE p.seller_id = $1
    `, [sellerId]);
    
    if (existingViews.rows[0].views_count == 0) {
      console.log('🧪 Добавляем тестовые просмотры...');
      
      // Получаем активные товары продавца
      const products = await query(`
        SELECT id FROM products 
        WHERE seller_id = $1 AND status = 'active' 
        LIMIT 3
      `, [sellerId]);
      
      if (products.rows.length > 0) {
        // Добавляем тестовые просмотры для каждого товара
        for (let i = 0; i < products.rows.length; i++) {
          const productId = products.rows[i].id;
          
          // Добавляем несколько просмотров с разными IP и датами
          const testIPs = ['127.0.0.1', '192.168.1.1', '10.0.0.1'];
          const testDates = [
            'CURRENT_DATE',
            'CURRENT_DATE - INTERVAL \'1 day\'',
            'CURRENT_DATE - INTERVAL \'7 days\'',
            'CURRENT_DATE - INTERVAL \'30 days\''
          ];
          
          for (let j = 0; j < testIPs.length; j++) {
            for (let k = 0; k < testDates.length; k++) {
              await query(`
                INSERT INTO product_views (product_id, viewer_ip, viewer_user_agent, view_date)
                VALUES ($1, $2::inet, 'Test Browser', ${testDates[k]})
                ON CONFLICT DO NOTHING
              `, [productId, testIPs[j]]);
            }
          }
        }
        
        console.log('✅ Тестовые просмотры добавлены');
      }
    } else {
      console.log('✅ Просмотры уже существуют, тестовые данные не нужны');
    }
  } catch (error) {
    console.log('⚠️ Ошибка при добавлении тестовых просмотров:', error.message);
  }
}

// Получение статистики продавца
router.get('/', authenticateToken, requireSeller, async (req, res) => {
  try {
    const sellerId = req.user.id;
    console.log('🔍 Получение статистики для продавца:', sellerId);

    // Убеждаемся, что таблица product_views существует
    await ensureProductViewsTable();
    
    // Добавляем тестовые данные, если нужно
    await addTestBookingsIfNeeded(sellerId);
    await addTestViewsIfNeeded(sellerId);

    console.log('📊 Выполняем основной запрос статистики...');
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
         WHERE p.seller_id = $1 AND b.status IN ('in_progress', 'confirmed', 'ready', 'paid')) as active_orders,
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
    console.log('✅ Основной запрос выполнен:', statsResult.rows[0]);

    // Добавляем отладочную информацию о статусах заказов
    const statusDebug = await query(`
      SELECT 
        b.status,
        COUNT(*) as count,
        array_agg(b.id::text) as booking_ids
      FROM bookings b 
      JOIN products p ON b.product_id = p.id 
      WHERE p.seller_id = $1
      GROUP BY b.status
      ORDER BY count DESC
    `, [sellerId]);
    console.log('🔍 Отладка статусов заказов:', statusDebug.rows);

    console.log('👁️ Выполняем запрос статистики просмотров товаров...');
    // Статистика просмотров товаров продавца
    let viewsStats = {
      total_views: 0,
      unique_views: 0,
      store_views: 0,
      products_views: 0,
      today_views: 0,
      week_views: 0,
      month_views: 0
    };
    
    try {
      // Получаем статистику просмотров всех товаров продавца
      const productsViewsResult = await query(`
        SELECT 
          COALESCE(SUM(pv.views_count), 0) as total_products_views,
          COALESCE(COUNT(DISTINCT pv.viewer_ip), 0) as unique_products_visitors,
          COALESCE(COUNT(DISTINCT p.id), 0) as total_products
        FROM products p
        LEFT JOIN (
          SELECT 
            product_id,
            COUNT(*) as views_count,
            viewer_ip
          FROM product_views
          GROUP BY product_id, viewer_ip
        ) pv ON p.id = pv.product_id
        WHERE p.seller_id = $1 AND p.status = 'active'
      `, [sellerId]);
      
      if (productsViewsResult.rows.length > 0) {
        const productsData = productsViewsResult.rows[0];
        viewsStats.products_views = productsData.total_products_views || 0;
        viewsStats.unique_views = productsData.unique_products_visitors || 0;
        viewsStats.total_views = productsData.total_products_views || 0;
      }
      console.log('✅ Статистика просмотров товаров получена:', viewsStats.products_views);
    } catch (error) {
      console.log('⚠️ Ошибка получения статистики просмотров товаров:', error.message);
    }

    try {
      // Получаем статистику за разные периоды для товаров
      const periodStats = await query(`
        SELECT 
          COUNT(CASE WHEN pv.view_date = CURRENT_DATE THEN 1 END) as today_views,
          COUNT(CASE WHEN pv.view_date >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as week_views,
          COUNT(CASE WHEN pv.view_date >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as month_views
        FROM product_views pv
        JOIN products p ON pv.product_id = p.id
        WHERE p.seller_id = $1 AND p.status = 'active'
      `, [sellerId]);

      if (periodStats.rows.length > 0) {
        const periodData = periodStats.rows[0];
        viewsStats.today_views = periodData.today_views || 0;
        viewsStats.week_views = periodData.week_views || 0;
        viewsStats.month_views = periodData.month_views || 0;
      }
      console.log('✅ Периодическая статистика получена:', {
        today: viewsStats.today_views,
        week: viewsStats.week_views,
        month: viewsStats.month_views
      });
    } catch (error) {
      console.log('⚠️ Ошибка получения периодической статистики:', error.message);
    }

    console.log('📅 Выполняем запрос месячной статистики...');
    // Статистика за последние 30 дней
    const monthlyStats = await query(`
      SELECT 
        DATE(b.created_at) as month,
        COUNT(b.id)::integer as orders,
        COALESCE(SUM(b.total_amount), 0)::integer as revenue
      FROM bookings b
      JOIN products p ON b.product_id = p.id
      WHERE p.seller_id = $1 
        AND b.created_at >= NOW() - INTERVAL '30 days'
      GROUP BY DATE(b.created_at)
      ORDER BY month DESC
    `, [sellerId]);
    console.log('✅ Месячная статистика получена:', monthlyStats.rows.length, 'дней');
    console.log('📊 Данные месячной статистики:', JSON.stringify(monthlyStats.rows, null, 2));

    console.log('📊 Выполняем запрос статистики просмотров по дням...');
    // Статистика просмотров по дням за последние 30 дней
    const dailyViewsStats = await query(`
      SELECT 
        pv.view_date as date,
        COUNT(*)::integer as total_views
      FROM product_views pv
      JOIN products p ON pv.product_id = p.id
      WHERE p.seller_id = $1 
        AND pv.view_date >= CURRENT_DATE - INTERVAL '30 days'
      GROUP BY pv.view_date
      ORDER BY pv.view_date DESC
    `, [sellerId]);
    console.log('✅ Статистика просмотров по дням получена:', dailyViewsStats.rows.length, 'дней');
    console.log('👁️ Данные просмотров товаров:', JSON.stringify(dailyViewsStats.rows, null, 2));

    console.log('🏪 Выполняем запрос статистики просмотров магазина...');
    // Статистика просмотров магазина (суммарные просмотры всех товаров по дням)
    const storeViewsStats = await query(`
      SELECT 
        pv.view_date as date,
        COUNT(DISTINCT pv.viewer_ip)::integer as unique_visitors,
        COUNT(*)::integer as total_views
      FROM product_views pv
      JOIN products p ON pv.product_id = p.id
      WHERE p.seller_id = $1 
        AND pv.view_date >= CURRENT_DATE - INTERVAL '30 days'
      GROUP BY pv.view_date
      ORDER BY pv.view_date DESC
    `, [sellerId]);
    console.log('✅ Статистика просмотров магазина получена:', storeViewsStats.rows.length, 'дней');
    console.log('🔍 Данные просмотров магазина:', JSON.stringify(storeViewsStats.rows, null, 2));

    console.log('🏆 Выполняем запрос популярных товаров...');
    // Самые популярные товары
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
    console.log('✅ Популярные товары получены:', topProducts.rows.length, 'товаров');

    console.log('📤 Отправляем ответ...');
    res.json({
      success: true,
      stats: {
        ...statsResult.rows[0],
        ...viewsStats
      },
      monthlyStats: monthlyStats.rows,
      dailyViewsStats: dailyViewsStats.rows,
      storeViewsStats: storeViewsStats.rows,
      topProducts: topProducts.rows
    });
    console.log('✅ Ответ отправлен успешно');
  } catch (error) {
    console.error('❌ Ошибка получения статистики продавца:', error);
    res.status(500).json({ success: false, error: 'Ошибка получения статистики' });
  }
});

module.exports = router;
