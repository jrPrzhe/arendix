const { createBookingStatusNotification } = require('./src/controllers/notificationController');
const { query } = require('./src/config/database');

async function testNotifications() {
  try {
    console.log('🧪 Тестирование системы уведомлений...');
    
    // Получаем тестовое бронирование
    const bookingResult = await query(`
      SELECT b.id, b.status, b.client_id, b.seller_id, p.title as product_title,
             seller.first_name || ' ' || seller.last_name as seller_name,
             client.first_name || ' ' || client.last_name as client_name
      FROM bookings b
      JOIN products p ON b.product_id = p.id
      JOIN users seller ON b.seller_id = seller.id
      JOIN users client ON b.client_id = client.id
      LIMIT 1
    `);
    
    if (bookingResult.rows.length === 0) {
      console.log('❌ Нет тестовых бронирований для проверки');
      return;
    }
    
    const booking = bookingResult.rows[0];
    console.log(`📋 Тестируем с бронированием ID: ${booking.id}`);
    console.log(`👤 Клиент: ${booking.client_name}`);
    console.log(`🏪 Продавец: ${booking.seller_name}`);
    console.log(`📦 Товар: ${booking.product_title}`);
    
    // Тестируем создание уведомлений для разных статусов
    const testStatuses = ['pending', 'confirmed', 'rejected', 'cancelled'];
    
    for (const status of testStatuses) {
      console.log(`\n🔔 Тестируем статус: ${status}`);
      
      try {
        const notifications = await createBookingStatusNotification(
          booking.id, 
          status, 
          { testReason: 'Тестовое уведомление' }
        );
        
        console.log(`✅ Создано ${notifications.length} уведомлений для статуса ${status}`);
        
        // Проверяем созданные уведомления
        for (const notification of notifications) {
          console.log(`  - Уведомление ID: ${notification.id}`);
          console.log(`    Пользователь: ${notification.user_id}`);
          console.log(`    Тип: ${notification.type}`);
          console.log(`    Цвет: ${notification.color_hex}`);
          console.log(`    Прочитано: ${notification.is_read}`);
        }
      } catch (error) {
        console.error(`❌ Ошибка создания уведомления для статуса ${status}:`, error.message);
      }
    }
    
    // Проверяем общее количество уведомлений
    const countResult = await query('SELECT COUNT(*) as total FROM notifications');
    console.log(`\n📊 Общее количество уведомлений в базе: ${countResult.rows[0].total}`);
    
    // Проверяем непрочитанные уведомления
    const unreadResult = await query('SELECT COUNT(*) as unread FROM notifications WHERE is_read = false');
    console.log(`📊 Непрочитанных уведомлений: ${unreadResult.rows[0].unread}`);
    
    console.log('\n🎉 Тестирование завершено!');
    
  } catch (error) {
    console.error('❌ Ошибка тестирования:', error);
  } finally {
    process.exit(0);
  }
}

testNotifications(); 