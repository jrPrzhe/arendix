const { query } = require('./src/config/database');

async function createTestChatData() {
  try {
    console.log('🔍 Создание тестовых данных для чата...\n');

    // 1. Получаем существующих пользователей
    console.log('1️⃣ Получение пользователей...');
    const usersResult = await query(`
      SELECT id, email, role FROM users 
      WHERE role IN ('client', 'seller') 
      ORDER BY created_at 
      LIMIT 4
    `);

    if (usersResult.rows.length < 2) {
      console.log('❌ Недостаточно пользователей для создания чата');
      return;
    }

    const client = usersResult.rows.find(u => u.role === 'client' && u.email === 'client@arenda.com');
    const seller = usersResult.rows.find(u => u.role === 'seller' && u.email === 'seller@arenda.com');

    if (!client || !seller) {
      console.log('❌ Не найден клиент или продавец');
      return;
    }

    console.log('✅ Пользователи найдены:');
    console.log('👤 Клиент:', client.email);
    console.log('👤 Продавец:', seller.email);

    // 2. Получаем существующий товар
    console.log('\n2️⃣ Получение товара...');
    const productResult = await query(`
      SELECT id, title FROM products 
      WHERE seller_id = $1 
      LIMIT 1
    `, [seller.id]);

    if (productResult.rows.length === 0) {
      console.log('❌ У продавца нет товаров');
      return;
    }

    const product = productResult.rows[0];
    console.log('✅ Товар найден:', product.title);

    // 3. Создаем бронирование
    console.log('\n3️⃣ Создание бронирования...');
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 3);

    const bookingResult = await query(`
      INSERT INTO bookings (
        product_id, client_id, seller_id, 
        start_date, end_date, status, 
        total_amount, deposit_amount
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id
    `, [
      product.id, client.id, seller.id,
      startDate, endDate, 'confirmed',
      1500.00, 500.00
    ]);

    const bookingId = bookingResult.rows[0].id;
    console.log('✅ Бронирование создано:', bookingId);

    // 4. Создаем тестовые сообщения
    console.log('\n4️⃣ Создание тестовых сообщений...');
    
    const messages = [
      {
        sender_id: client.id,
        receiver_id: seller.id,
        message_text: 'Здравствуйте! Интересует ваш товар. Можно ли арендовать на выходные?',
        created_at: new Date(Date.now() - 3600000) // 1 час назад
      },
      {
        sender_id: seller.id,
        receiver_id: client.id,
        message_text: 'Добрый день! Конечно, товар доступен для аренды. Какие именно даты вас интересуют?',
        created_at: new Date(Date.now() - 3000000) // 50 минут назад
      },
      {
        sender_id: client.id,
        receiver_id: seller.id,
        message_text: 'Хотел бы арендовать с пятницы по воскресенье. Сколько это будет стоить?',
        created_at: new Date(Date.now() - 2400000) // 40 минут назад
      },
      {
        sender_id: seller.id,
        receiver_id: client.id,
        message_text: 'Отлично! Стоимость аренды на 3 дня составит 1500 рублей. Нужен ли залог?',
        created_at: new Date(Date.now() - 1800000) // 30 минут назад
      },
      {
        sender_id: client.id,
        receiver_id: seller.id,
        message_text: 'Да, согласен! Как можно забрать товар?',
        created_at: new Date(Date.now() - 1200000) // 20 минут назад
      },
      {
        sender_id: seller.id,
        receiver_id: client.id,
        message_text: 'Можете забрать в любое время с 9:00 до 18:00. Адрес: ул. Примерная, 123. Подтвердите, пожалуйста, бронирование.',
        created_at: new Date(Date.now() - 600000) // 10 минут назад
      }
    ];

    for (const message of messages) {
      await query(`
        INSERT INTO messages (
          booking_id, sender_id, receiver_id, 
          message_text, message_type, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6)
      `, [
        bookingId, message.sender_id, message.receiver_id,
        message.message_text, 'text', message.created_at
      ]);
    }

    console.log('✅ Создано сообщений:', messages.length);

    // 5. Создаем еще одно бронирование для разнообразия
    console.log('\n5️⃣ Создание второго бронирования...');
    const startDate2 = new Date();
    startDate2.setDate(startDate2.getDate() + 7);
    const endDate2 = new Date(startDate2);
    endDate2.setDate(endDate2.getDate() + 2);

    const bookingResult2 = await query(`
      INSERT INTO bookings (
        product_id, client_id, seller_id, 
        start_date, end_date, status, 
        total_amount, deposit_amount
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id
    `, [
      product.id, client.id, seller.id,
      startDate2, endDate2, 'pending',
      1000.00, 300.00
    ]);

    const bookingId2 = bookingResult2.rows[0].id;
    console.log('✅ Второе бронирование создано:', bookingId2);

    // 6. Создаем сообщения для второго бронирования
    const messages2 = [
      {
        sender_id: client.id,
        receiver_id: seller.id,
        message_text: 'Здравствуйте! Хотел бы забронировать товар на следующую неделю.',
        created_at: new Date(Date.now() - 1800000) // 30 минут назад
      },
      {
        sender_id: seller.id,
        receiver_id: client.id,
        message_text: 'К сожалению, на следующую неделю товар уже забронирован. Может быть, рассмотрите другие даты?',
        created_at: new Date(Date.now() - 1200000) // 20 минут назад
      }
    ];

    for (const message of messages2) {
      await query(`
        INSERT INTO messages (
          booking_id, sender_id, receiver_id, 
          message_text, message_type, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6)
      `, [
        bookingId2, message.sender_id, message.receiver_id,
        message.message_text, 'text', message.created_at
      ]);
    }

    console.log('✅ Создано сообщений для второго чата:', messages2.length);

    console.log('\n🎉 Тестовые данные чата созданы успешно!');
    console.log('\n📋 Создано:');
    console.log('- 2 бронирования');
    console.log('- 8 сообщений');
    console.log('- 2 активных чата');
    
    console.log('\n🌐 Теперь можно тестировать чат на: http://localhost:3000/chat');

  } catch (error) {
    console.error('❌ Ошибка создания тестовых данных:', error);
  }
}

createTestChatData(); 