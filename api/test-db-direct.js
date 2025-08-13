const { query } = require('./src/config/database');

async function testDbDirect() {
  try {
    console.log('🔍 Прямая проверка базы данных...\n');

    // 1. Проверяем товар
    console.log('1️⃣ Проверка товара...');
    const productId = '2a90ea38-239c-4727-bf76-6919bea0dde5';
    
    const productResult = await query(`
      SELECT p.id, p.title, p.seller_id, p.status, u.first_name, u.last_name
      FROM products p
      JOIN users u ON p.seller_id = u.id
      WHERE p.id = $1
    `, [productId]);

    if (productResult.rows.length > 0) {
      const product = productResult.rows[0];
      console.log('✅ Товар найден:', product);
    } else {
      console.log('❌ Товар не найден');
      return;
    }

    // 2. Проверяем пользователей
    console.log('\n2️⃣ Проверка пользователей...');
    const usersResult = await query(`
      SELECT id, email, role, status
      FROM users
      WHERE role = 'client'
      ORDER BY created_at DESC
      LIMIT 3
    `);

    console.log('📋 Последние клиенты:');
    usersResult.rows.forEach((user, index) => {
      console.log(`   ${index + 1}. ${user.email} (${user.role}) - ${user.status}`);
    });

    // 3. Пробуем создать бронирование напрямую
    console.log('\n3️⃣ Тест создания бронирования...');
    const clientId = usersResult.rows[0].id;
    const sellerId = productResult.rows[0].seller_id;

    console.log('📋 Параметры:', { productId, clientId, sellerId });

    try {
      const bookingResult = await query(`
        INSERT INTO bookings (product_id, client_id, seller_id, status, start_date, end_date, total_days, daily_rate, total_amount, created_at)
        VALUES ($1, $2, $3, 'chat_only', CURRENT_DATE, CURRENT_DATE + INTERVAL '1 day', 1, 0.01, 0.01, NOW())
        RETURNING id
      `, [productId, clientId, sellerId]);

      console.log('✅ Бронирование создано:', bookingResult.rows[0]);

      // Удаляем тестовое бронирование
      await query(`DELETE FROM bookings WHERE id = $1`, [bookingResult.rows[0].id]);
      console.log('✅ Тестовое бронирование удалено');

    } catch (error) {
      console.log('❌ Ошибка создания бронирования:');
      console.log('   Сообщение:', error.message);
      console.log('   Код:', error.code);
      console.log('   Детали:', error.detail);
    }

  } catch (error) {
    console.error('❌ Ошибка тестирования:', error);
  }
}

testDbDirect(); 