const { query } = require('./src/config/database.js');

async function testSellerSettingsAPI() {
  try {
    console.log('🔍 Тестирование API настроек продавца...\n');

    // 1. Проверяем, есть ли продавцы в базе
    console.log('1. Проверка продавцов в базе:');
    const sellersResult = await query(`
      SELECT id, email, role, first_name, last_name 
      FROM users 
      WHERE role = 'seller' 
      LIMIT 5
    `);
    
    if (sellersResult.rows.length === 0) {
      console.log('   ❌ Продавцы не найдены в базе');
      return;
    }
    
    console.log(`   ✅ Найдено продавцов: ${sellersResult.rows.length}`);
    sellersResult.rows.forEach((seller, index) => {
      console.log(`   ${index + 1}. ${seller.first_name} ${seller.last_name} (${seller.email})`);
    });

    const testSellerId = sellersResult.rows[0].id;
    console.log(`\n   🎯 Тестируем с продавцом: ${testSellerId}`);

    // 2. Проверяем настройки категорий
    console.log('\n2. Проверка настроек категорий:');
    try {
      const categoriesResult = await query(`
        SELECT 
          c.id,
          c.name,
          COALESCE(scs.is_visible, true) as is_visible,
          COALESCE(scs.display_order, 0) as display_order,
          (SELECT COUNT(*) FROM products WHERE category_id = c.id AND seller_id = $1 AND status = 'active') as products_count
        FROM categories c
        LEFT JOIN seller_category_settings scs ON c.id = scs.category_id AND scs.seller_id = $1
        ORDER BY COALESCE(scs.display_order, 0), c.name
      `, [testSellerId]);
      
      console.log(`   ✅ Найдено категорий: ${categoriesResult.rows.length}`);
      if (categoriesResult.rows.length > 0) {
        console.log('   📋 Первые 3 категории:');
        categoriesResult.rows.slice(0, 3).forEach((cat, index) => {
          console.log(`      ${index + 1}. ${cat.name} (видима: ${cat.is_visible}, товаров: ${cat.products_count})`);
        });
      }
    } catch (error) {
      console.log('   ❌ Ошибка при получении категорий:', error.message);
    }

    // 3. Проверяем расписание
    console.log('\n3. Проверка расписания:');
    try {
      const scheduleResult = await query(`
        SELECT day_of_week, is_working_day, open_time, close_time
        FROM seller_schedule
        WHERE seller_id = $1
        ORDER BY day_of_week
      `, [testSellerId]);
      
      if (scheduleResult.rows.length === 0) {
        console.log('   ℹ️ Расписание не настроено для продавца');
        
        // Создаем базовое расписание
        console.log('   🔧 Создаем базовое расписание...');
        const days = [
          { day: 1, name: 'Понедельник', open: '09:00', close: '18:00' },
          { day: 2, name: 'Вторник', open: '09:00', close: '18:00' },
          { day: 3, name: 'Среда', open: '09:00', close: '18:00' },
          { day: 4, name: 'Четверг', open: '09:00', close: '18:00' },
          { day: 5, name: 'Пятница', open: '09:00', close: '18:00' },
          { day: 6, name: 'Суббота', open: '10:00', close: '16:00' },
          { day: 0, name: 'Воскресенье', open: null, close: null, working: false }
        ];
        
        for (const day of days) {
          await query(`
            INSERT INTO seller_schedule (seller_id, day_of_week, is_working_day, open_time, close_time)
            VALUES ($1, $2, $3, $4, $5)
            ON CONFLICT (seller_id, day_of_week) DO NOTHING
          `, [testSellerId, day.day, day.working !== false, day.open, day.close]);
        }
        
        console.log('   ✅ Базовое расписание создано');
      } else {
        console.log(`   ✅ Найдено дней в расписании: ${scheduleResult.rows.length}`);
        scheduleResult.rows.forEach((day, index) => {
          const dayNames = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
          const dayName = dayNames[day.day_of_week];
          const time = day.is_working_day ? `${day.open_time} - ${day.close_time}` : 'Выходной';
          console.log(`      ${dayName}: ${time}`);
        });
      }
    } catch (error) {
      console.log('   ❌ Ошибка при получении расписания:', error.message);
    }

    // 4. Проверяем баннер
    console.log('\n4. Проверка баннера:');
    try {
      const bannerResult = await query(`
        SELECT banner_image_url, banner_title, banner_subtitle, banner_button_text, banner_button_url, is_active
        FROM seller_banners
        WHERE seller_id = $1 AND is_active = true
        ORDER BY created_at DESC
        LIMIT 1
      `, [testSellerId]);
      
      if (bannerResult.rows.length === 0) {
        console.log('   ℹ️ Баннер не настроен для продавца');
      } else {
        console.log('   ✅ Баннер найден:', bannerResult.rows[0]);
      }
    } catch (error) {
      console.log('   ❌ Ошибка при получении баннера:', error.message);
    }

    // 5. Проверяем геолокацию
    console.log('\n5. Проверка геолокации:');
    try {
      const locationResult = await query(`
        SELECT location_lat, location_lng, location_address
        FROM users
        WHERE id = $1 AND role = 'seller'
      `, [testSellerId]);
      
      if (locationResult.rows.length === 0) {
        console.log('   ❌ Продавец не найден');
        return;
      }
      
      const location = locationResult.rows[0];
      if (location.location_lat && location.location_lng) {
        console.log(`   ✅ Геолокация настроена: ${location.location_lat}, ${location.location_lng}`);
        if (location.location_address) {
          console.log(`   📍 Адрес: ${location.location_address}`);
        }
      } else {
        console.log('   ℹ️ Геолокация не настроена');
      }
    } catch (error) {
      console.log('   ❌ Ошибка при получении геолокации:', error.message);
    }

    // 6. Проверяем адреса
    console.log('\n6. Проверка адресов:');
    try {
      const addressesResult = await query(`
        SELECT id, name, address, lat, lng, is_active, display_order
        FROM seller_addresses
        WHERE seller_id = $1
        ORDER BY display_order, name
      `, [testSellerId]);
      
      if (addressesResult.rows.length === 0) {
        console.log('   ℹ️ Адреса не добавлены для продавца');
      } else {
        console.log(`   ✅ Найдено адресов: ${addressesResult.rows.length}`);
        addressesResult.rows.forEach((addr, index) => {
          console.log(`      ${index + 1}. ${addr.name}: ${addr.address}`);
        });
      }
    } catch (error) {
      console.log('   ❌ Ошибка при получении адресов:', error.message);
    }

    // 7. Проверяем статистику
    console.log('\n7. Проверка статистики:');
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
           WHERE p.seller_id = $1 AND b.status IN ('in_progress')) as active_orders,
          (SELECT COUNT(*) FROM bookings b 
           JOIN products p ON b.product_id = p.id 
           WHERE p.seller_id = $1 AND b.status = 'completed') as completed_orders,
          (SELECT COALESCE(SUM(b.total_amount), 0) FROM bookings b 
           JOIN products p ON b.product_id = p.id 
           WHERE p.seller_id = $1 AND b.status = 'completed') as total_revenue
      `, [testSellerId]);
      
      const stats = statsResult.rows[0];
      console.log('   ✅ Статистика получена:');
      console.log(`      📦 Всего товаров: ${stats.total_products}`);
      console.log(`      ✅ Активных товаров: ${stats.active_products}`);
      console.log(`      ⏳ Товаров на модерации: ${stats.pending_products}`);
      console.log(`      📋 Всего заказов: ${stats.total_orders}`);
      console.log(`      🔄 Активных заказов: ${stats.active_orders}`);
      console.log(`      ✅ Завершенных заказов: ${stats.completed_orders}`);
      console.log(`      💰 Общий доход: ${stats.total_revenue} ₽`);
      
    } catch (error) {
      console.log('   ❌ Ошибка при получении статистики:', error.message);
    }

    console.log('\n✅ Тестирование API завершено!');
    console.log('\n📝 Рекомендации:');
    console.log('- Убедитесь, что пользователь аутентифицирован как продавец');
    console.log('- Проверьте, что JWT токен передается в заголовке Authorization');
    console.log('- Убедитесь, что роль пользователя = "seller"');

  } catch (error) {
    console.error('❌ Ошибка при тестировании API:', error);
  } finally {
    process.exit(0);
  }
}

testSellerSettingsAPI();
