/**
 * Тест системы соглашений для заказов
 * Проверяет работу API endpoints для договоров
 */

const axios = require('axios');

// Конфигурация
const API_BASE_URL = 'http://localhost:3001/api';
let authToken = null;
let testBookingId = null;

// Тестовые данные
const testUser = {
  email: 'test@example.com',
  password: 'testpassword123'
};

const testBooking = {
  productId: '550e8400-e29b-41d4-a716-446655440000', // Замените на реальный ID
  startDate: '2024-02-01',
  endDate: '2024-02-03',
  quantity: 1,
  notes: 'Тестовое бронирование для проверки соглашений'
};

/**
 * Авторизация пользователя
 */
async function authenticateUser() {
  try {
    console.log('🔐 Авторизация пользователя...');
    
    const response = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: testUser.email,
      password: testUser.password
    });

    if (response.data.success) {
      authToken = response.data.token;
      console.log('✅ Пользователь авторизован');
      return true;
    } else {
      console.error('❌ Ошибка авторизации:', response.data.error);
      return false;
    }
  } catch (error) {
    console.error('❌ Ошибка при авторизации:', error.response?.data || error.message);
    return false;
  }
}

/**
 * Создание тестового бронирования
 */
async function createTestBooking() {
  try {
    console.log('📋 Создание тестового бронирования...');
    
    const response = await axios.post(`${API_BASE_URL}/bookings/draft`, testBooking, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (response.data.success) {
      testBookingId = response.data.booking.id;
      console.log('✅ Тестовое бронирование создано:', testBookingId);
      return true;
    } else {
      console.error('❌ Ошибка создания бронирования:', response.data.error);
      return false;
    }
  } catch (error) {
    console.error('❌ Ошибка при создании бронирования:', error.response?.data || error.message);
    return false;
  }
}

/**
 * Тест сохранения договора клиентом
 */
async function testClientAgreement() {
  try {
    console.log('📋 Тест согласия клиента с договором...');
    
    const contractData = {
      Номер_договора: `ДОГ-${testBookingId.toString().padStart(6, '0')}`,
      Дата_подписания_ДД_ММ_ГГГГ: new Date().toLocaleDateString('ru-RU'),
      Город_подписания: 'Москва',
      ФИО_Арендодателя_или_НаименованиеЮЛ: 'Тестовый Продавец',
      ФИО_Арендатора: 'Тестовый Клиент',
      Название_декора: 'Тестовый декор',
      Количество: 1,
      Количество_суток: 2,
      Сумма_аренды: 1000,
      Сумма_залога: 500
    };

    const response = await axios.post(`${API_BASE_URL}/bookings/${testBookingId}/contract`, {
      contractData
    }, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (response.data.success) {
      console.log('✅ Договор успешно сохранен клиентом');
      return true;
    } else {
      console.error('❌ Ошибка сохранения договора:', response.data.error);
      return false;
    }
  } catch (error) {
    console.error('❌ Ошибка при сохранении договора:', error.response?.data || error.message);
    return false;
  }
}

/**
 * Тест отправки бронирования продавцу
 */
async function testSubmitBooking() {
  try {
    console.log('📤 Тест отправки бронирования продавцу...');
    
    const response = await axios.post(`${API_BASE_URL}/bookings/${testBookingId}/submit`, {}, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });

    if (response.data.success) {
      console.log('✅ Бронирование успешно отправлено продавцу');
      return true;
    } else {
      console.error('❌ Ошибка отправки бронирования:', response.data.error);
      return false;
    }
  } catch (error) {
    console.error('❌ Ошибка при отправке бронирования:', error.response?.data || error.message);
    return false;
  }
}

/**
 * Тест получения договора
 */
async function testGetContract() {
  try {
    console.log('📋 Тест получения договора...');
    
    const response = await axios.get(`${API_BASE_URL}/bookings/${testBookingId}/contract`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });

    if (response.data.success) {
      console.log('✅ Договор успешно получен');
      console.log('📊 Статус согласий:', response.data.contract.agreements);
      return true;
    } else {
      console.error('❌ Ошибка получения договора:', response.data.error);
      return false;
    }
  } catch (error) {
    console.error('❌ Ошибка при получении договора:', error.response?.data || error.message);
    return false;
  }
}

/**
 * Тест скачивания PDF договора
 */
async function testDownloadPDF() {
  try {
    console.log('📄 Тест скачивания PDF договора...');
    
    const response = await axios.get(`${API_BASE_URL}/bookings/${testBookingId}/contract/pdf`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });

    if (response.data.success) {
      console.log('✅ PDF договора готов к скачиванию');
      return true;
    } else {
      console.error('❌ Ошибка подготовки PDF:', response.data.error);
      return false;
    }
  } catch (error) {
    console.error('❌ Ошибка при подготовке PDF:', error.response?.data || error.message);
    return false;
  }
}

/**
 * Основная функция тестирования
 */
async function runTests() {
  console.log('🚀 Запуск тестов системы соглашений...\n');

  // Авторизация
  if (!await authenticateUser()) {
    console.error('❌ Не удалось авторизоваться. Прерываем тесты.');
    return;
  }

  // Создание тестового бронирования
  if (!await createTestBooking()) {
    console.error('❌ Не удалось создать тестовое бронирование. Прерываем тесты.');
    return;
  }

  // Тест согласия клиента
  if (!await testClientAgreement()) {
    console.error('❌ Тест согласия клиента не прошел.');
    return;
  }

  // Тест отправки бронирования
  if (!await testSubmitBooking()) {
    console.error('❌ Тест отправки бронирования не прошел.');
    return;
  }

  // Тест получения договора
  if (!await testGetContract()) {
    console.error('❌ Тест получения договора не прошел.');
    return;
  }

  // Тест скачивания PDF
  if (!await testDownloadPDF()) {
    console.error('❌ Тест скачивания PDF не прошел.');
    return;
  }

  console.log('\n🎉 Все тесты системы соглашений прошли успешно!');
  console.log('📋 Тестовое бронирование ID:', testBookingId);
}

/**
 * Очистка тестовых данных
 */
async function cleanup() {
  if (testBookingId) {
    try {
      console.log('🧹 Очистка тестовых данных...');
      
      // Удаляем тестовое бронирование
      await axios.delete(`${API_BASE_URL}/bookings/admin/${testBookingId}`, {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      
      console.log('✅ Тестовые данные очищены');
    } catch (error) {
      console.error('⚠️ Ошибка при очистке тестовых данных:', error.response?.data || error.message);
    }
  }
}

// Запуск тестов
if (require.main === module) {
  runTests()
    .then(() => {
      console.log('\n✅ Тестирование завершено');
    })
    .catch((error) => {
      console.error('\n❌ Ошибка при тестировании:', error);
    })
    .finally(() => {
      // Очистка через 5 секунд
      setTimeout(cleanup, 5000);
    });
}

module.exports = {
  runTests,
  cleanup
};
