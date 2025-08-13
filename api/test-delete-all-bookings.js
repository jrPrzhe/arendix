const axios = require('axios');

const BASE_URL = 'http://localhost:3001';
const ADMIN_EMAIL = 'admin@example.com'; // Замените на реальный email администратора
const ADMIN_PASSWORD = 'admin123'; // Замените на реальный пароль администратора

async function testDeleteAllBookings() {
  try {
    console.log('🧪 Тестирование функциональности удаления всех бронирований...\n');

    // 1. Авторизация администратора
    console.log('1️⃣ Авторизация администратора...');
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD
    });

    if (!loginResponse.data.success) {
      throw new Error('Ошибка авторизации: ' + loginResponse.data.error);
    }

    const token = loginResponse.data.token;
    console.log('✅ Администратор авторизован\n');

    // 2. Проверяем текущее количество бронирований
    console.log('2️⃣ Проверка текущего количества бронирований...');
    const statsResponse = await axios.get(`${BASE_URL}/admin/stats`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (!statsResponse.data.success) {
      throw new Error('Ошибка получения статистики: ' + statsResponse.data.error);
    }

    const totalBookings = statsResponse.data.stats.total_bookings;
    console.log(`📊 Текущее количество бронирований: ${totalBookings}\n`);

    if (totalBookings === 0) {
      console.log('ℹ️ Нет бронирований для удаления. Тест завершен.');
      return;
    }

    // 3. Удаляем все бронирования
    console.log('3️⃣ Удаление всех бронирований...');
    const deleteResponse = await axios.delete(`${BASE_URL}/admin/bookings/all`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (!deleteResponse.data.success) {
      throw new Error('Ошибка удаления всех бронирований: ' + deleteResponse.data.error);
    }

    console.log(`✅ ${deleteResponse.data.message}`);
    console.log(`🗑️ Удалено бронирований: ${deleteResponse.data.deletedCount}\n`);

    // 4. Проверяем, что все бронирования действительно удалены
    console.log('4️⃣ Проверка результата удаления...');
    const statsAfterResponse = await axios.get(`${BASE_URL}/admin/stats`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (!statsAfterResponse.data.success) {
      throw new Error('Ошибка получения статистики после удаления: ' + statsAfterResponse.data.error);
    }

    const totalBookingsAfter = statsAfterResponse.data.stats.total_bookings;
    console.log(`📊 Количество бронирований после удаления: ${totalBookingsAfter}`);

    if (totalBookingsAfter === 0) {
      console.log('✅ Все бронирования успешно удалены!');
    } else {
      console.log('❌ Ошибка: не все бронирования были удалены');
    }

    console.log('\n🎉 Тест завершен успешно!');

  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.message);
    if (error.response) {
      console.error('Детали ошибки:', error.response.data);
    }
  }
}

// Запуск теста
testDeleteAllBookings();
