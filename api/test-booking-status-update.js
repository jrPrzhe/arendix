const { query } = require('./src/config/database');

async function testBookingStatusUpdate() {
  try {
    console.log('🧪 Тестирование обновления статуса бронирования...');
    
    // Получаем список бронирований для тестирования
    const bookingsResult = await query(`
      SELECT 
        b.id,
        b.status,
        b.product_id,
        p.title as product_title,
        u.first_name || ' ' || u.last_name as client_name
      FROM bookings b
      JOIN products p ON b.product_id = p.id
      JOIN users u ON b.client_id = u.id
      WHERE b.status IN ('draft', 'pending', 'confirmed')
      LIMIT 5
    `);
    
    if (bookingsResult.rows.length === 0) {
      console.log('❌ Нет доступных бронирований для тестирования');
      return;
    }
    
    console.log('📋 Найдены бронирования для тестирования:');
    bookingsResult.rows.forEach((booking, index) => {
      console.log(`  ${index + 1}. ID: ${booking.id}, Статус: ${booking.status}, Товар: ${booking.product_title}, Клиент: ${booking.client_name}`);
    });
    
    // Тестируем SQL-запросы
    console.log('\n🔍 Тестирование SQL-запросов...');
    
    // Тест 1: Обновление на 'pending'
    console.log('\n📝 Тест 1: Обновление на "pending"');
    const testQuery1 = `
      UPDATE bookings 
      SET status = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING id, status, updated_at
    `;
    
    try {
      const result1 = await query(testQuery1, ['pending', bookingsResult.rows[0].id]);
      console.log('✅ Запрос 1 выполнен успешно:', result1.rows[0]);
    } catch (error) {
      console.log('❌ Ошибка в запросе 1:', error.message);
    }
    
    // Тест 2: Обновление на 'confirmed'
    console.log('\n📝 Тест 2: Обновление на "confirmed"');
    const testQuery2 = `
      UPDATE bookings 
      SET status = $1, confirmed_at = NOW(), updated_at = NOW()
      WHERE id = $2
      RETURNING id, status, confirmed_at, updated_at
    `;
    
    try {
      const result2 = await query(testQuery2, ['confirmed', bookingsResult.rows[0].id]);
      console.log('✅ Запрос 2 выполнен успешно:', result2.rows[0]);
    } catch (error) {
      console.log('❌ Ошибка в запросе 2:', error.message);
    }
    
         // Тест 3: Обновление на 'cancelled'
     console.log('\n📝 Тест 3: Обновление на "cancelled"');
     const testQuery3 = `
       UPDATE bookings 
       SET status = $1, cancel_reason = $2, cancelled_at = NOW(), updated_at = NOW()
       WHERE id = $3
       RETURNING id, status, cancel_reason, cancelled_at, updated_at
     `;
     
     try {
       const result3 = await query(testQuery3, ['cancelled', 'Тестовая отмена', bookingsResult.rows[0].id]);
       console.log('✅ Запрос 3 выполнен успешно:', result3.rows[0]);
     } catch (error) {
       console.log('❌ Ошибка в запросе 3:', error.message);
       console.log('💡 Возможно, нужно добавить столбец cancel_reason. Запустите: node add-cancel-reason-column.js');
     }
    
    // Проверяем текущий статус
    console.log('\n🔍 Проверяем текущий статус тестового бронирования...');
    const currentStatus = await query(`
      SELECT id, status, updated_at FROM bookings WHERE id = $1
    `, [bookingsResult.rows[0].id]);
    
    if (currentStatus.rows.length > 0) {
      console.log('📊 Текущий статус:', currentStatus.rows[0]);
    }
    
    console.log('\n🎉 Тестирование завершено!');
    
  } catch (error) {
    console.error('❌ Ошибка тестирования:', error);
  } finally {
    process.exit(0);
  }
}

// Запускаем тест
testBookingStatusUpdate();
