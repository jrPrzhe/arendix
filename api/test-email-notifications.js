const { sendBookingStatusEmailNotification, sendChatMessageEmailNotification, sendReviewEmailNotification } = require('./src/services/emailService');

async function testEmailNotifications() {
  console.log('🧪 Тестирование системы email-уведомлений...\n');

  try {
    // Тест 1: Уведомление о статусе бронирования
    console.log('1️⃣ Тест уведомления о статусе бронирования...');
    await sendBookingStatusEmailNotification(
      'test@example.com',
      'Тестовый Пользователь',
      {
        type: 'confirmed',
        message: 'Ваша бронь подтверждена! Свяжитесь с продавцом для передачи декора.',
        booking_number: 'TEST123',
        product_title: 'Тестовый декоративный элемент',
        seller_name: 'Тестовый Продавец',
        client_name: 'Тестовый Клиент',
        amount: '2500',
        deliveryDate: '15.01.2025',
        returnDate: '22.01.2025'
      }
    );
    console.log('✅ Тест 1 пройден успешно\n');

    // Тест 2: Уведомление о новом сообщении
    console.log('2️⃣ Тест уведомления о новом сообщении...');
    await sendChatMessageEmailNotification(
      'test@example.com',
      'Тестовый Пользователь',
      'Тестовый Отправитель',
      'Здравствуйте! У вас есть вопросы по бронированию?',
      'TEST123'
    );
    console.log('✅ Тест 2 пройден успешно\n');

    // Тест 3: Уведомление о новом отзыве
    console.log('3️⃣ Тест уведомления о новом отзыве...');
    await sendReviewEmailNotification(
      'test@example.com',
      'Тестовый Пользователь',
      'Тестовый Рецензент',
      'Тестовый декоративный элемент',
      5
    );
    console.log('✅ Тест 3 пройден успешно\n');

    // Тест 4: Разные статусы бронирования
    console.log('4️⃣ Тест разных статусов бронирования...');
    const statuses = ['pending', 'paid', 'ready', 'completed', 'cancelled'];
    
    for (const status of statuses) {
      console.log(`   Тестируем статус: ${status}`);
      await sendBookingStatusEmailNotification(
        'test@example.com',
        'Тестовый Пользователь',
        {
          type: status,
          message: `Тестовое уведомление для статуса: ${status}`,
          booking_number: 'TEST456',
          product_title: 'Тестовый товар',
          seller_name: 'Тестовый Продавец',
          client_name: 'Тестовый Клиент',
          amount: '1500',
          deliveryDate: '20.01.2025',
          returnDate: '27.01.2025'
        }
      );
      console.log(`   ✅ Статус ${status} протестирован`);
    }
    console.log('✅ Тест 4 пройден успешно\n');

    console.log('🎉 Все тесты email-уведомлений пройдены успешно!');
    console.log('\n📧 Проверьте папку "Входящие" и "Спам" на test@example.com');
    console.log('🔗 Если используется Ethereal, проверьте Preview URL в логах');

  } catch (error) {
    console.error('❌ Ошибка при тестировании email-уведомлений:', error);
    
    if (error.code === 'EAUTH') {
      console.log('\n💡 Возможные решения:');
      console.log('1. Проверьте правильность EMAIL_USER и EMAIL_PASSWORD');
      console.log('2. Убедитесь, что включена двухфакторная аутентификация Gmail');
      console.log('3. Создайте пароль приложения для Gmail');
      console.log('4. Проверьте настройки безопасности Google аккаунта');
    } else if (error.code === 'ECONNECTION') {
      console.log('\n💡 Возможные решения:');
      console.log('1. Проверьте правильность SMTP_HOST и SMTP_PORT');
      console.log('2. Убедитесь, что SMTP-сервер доступен');
      console.log('3. Проверьте настройки файрвола');
    }
  }
}

// Запуск тестов
if (require.main === module) {
  testEmailNotifications();
}

module.exports = { testEmailNotifications };

