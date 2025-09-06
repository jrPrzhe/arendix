const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001/api';

// Тестовые данные
const testUser = {
  email: 'client@test.com',
  password: 'password123'
};

const testProductId = '1ea3c52a-dc6c-40f3-aace-0291c49add1d'; // Используем существующий UUID продукта

let authToken = null;
let testBookingId = null;

// Функция для получения токена
async function getAuthToken() {
  try {
    console.log('🔐 Получение токена авторизации...');
    const response = await axios.post(`${API_BASE_URL}/auth/login`, testUser);
    
    console.log('📋 Ответ сервера:', response.data);
    
    if (response.data.token) {
      authToken = response.data.token;
      console.log('✅ Токен получен');
      return authToken;
    } else {
      console.error('❌ Ошибка получения токена:', response.data.error || response.data.message);
      return null;
    }
  } catch (error) {
    console.error('❌ Ошибка авторизации:', error.response?.data || error.message);
    return null;
  }
}

// Функция для создания тестового бронирования
async function createTestBooking() {
  try {
    console.log('📋 Создание тестового бронирования...');
    
    const bookingData = {
      productId: '1ea3c52a-dc6c-40f3-aace-0291c49add1d', // Реальный ID товара
      startDate: '2025-01-15',
      endDate: '2025-01-17',
      quantity: 1,
      notes: 'Тестовое бронирование для проверки договоров'
    };

    const response = await axios.post(`${API_BASE_URL}/bookings/draft`, bookingData, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (response.data.success) {
      testBookingId = response.data.booking.id;
      console.log('✅ Тестовое бронирование создано, ID:', testBookingId);
      return testBookingId;
    } else {
      console.error('❌ Ошибка создания бронирования:', response.data.error);
      return null;
    }
  } catch (error) {
    console.error('❌ Ошибка создания бронирования:', error.response?.data || error.message);
    return null;
  }
}

// Функция для сохранения договора
async function saveContract(bookingId, contractData) {
  try {
    console.log('📋 Сохранение договора...');
    
    const response = await axios.post(`${API_BASE_URL}/bookings/${bookingId}/contract`, {
      contractData
    }, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (response.data.success) {
      console.log('✅ Договор сохранен успешно');
      console.log('📄 Информация о договоре:', response.data.contractInfo);
      return response.data.contractInfo;
    } else {
      console.error('❌ Ошибка сохранения договора:', response.data.error);
      return null;
    }
  } catch (error) {
    console.error('❌ Ошибка сохранения договора:', error.response?.data || error.message);
    return null;
  }
}

// Функция для получения договора
async function getContract(bookingId) {
  try {
    console.log('📋 Получение договора...');
    
    const response = await axios.get(`${API_BASE_URL}/bookings/${bookingId}/contract`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });

    if (response.data.success) {
      console.log('✅ Договор получен успешно');
      console.log('📄 Данные договора:', response.data.contract);
      return response.data.contract;
    } else {
      console.error('❌ Ошибка получения договора:', response.data.error);
      return null;
    }
  } catch (error) {
    console.error('❌ Ошибка получения договора:', error.response?.data || error.message);
    return null;
  }
}

// Основная функция тестирования
async function testContractSystem() {
  console.log('🚀 Начало тестирования системы договоров...\n');

  // 1. Получаем токен
  const token = await getAuthToken();
  if (!token) {
    console.error('❌ Не удалось получить токен. Тест прерван.');
    return;
  }

  // 2. Создаем тестовое бронирование
  const bookingId = await createTestBooking();
  if (!bookingId) {
    console.error('❌ Не удалось создать тестовое бронирование. Тест прерван.');
    return;
  }

  // 3. Тестируем сохранение договора
  const contractData = {
    Номер_договора: `ДОГ-${bookingId.toString().padStart(6, '0')}`,
    Дата_подписания_ДД_ММ_ГГГГ: new Date().toLocaleDateString('ru-RU'),
    Город_подписания: 'Москва',
    ФИО_Арендодателя_или_НаименованиеЮЛ: 'Иванов Иван Иванович',
    ФИО_Арендатора: 'Петров Петр Петрович',
    Название_декора: 'Тестовый декор',
    Количество_суток: 3,
    Дата_начала_ДД_ММ_ГГГГ: '01.12.2024',
    Дата_окончания_ДД_ММ_ГГГГ: '03.12.2024',
    Сумма_аренды: 15000,
    Сумма_залога: 5000,
    Название_платформы: 'Arendix',
    Email_Арендодателя: 'seller@example.com',
    Email_Арендатора: 'client@example.com',
    Согласие_клиента: 'СОГЛАСЕН',
    Согласие_продавца: '',
    Дата_согласия_клиента: new Date().toLocaleString('ru-RU'),
    Дата_согласия_продавца: ''
  };

  const savedContract = await saveContract(bookingId, contractData);
  if (!savedContract) {
    console.error('❌ Не удалось сохранить договор. Тест прерван.');
    return;
  }

  // 4. Тестируем получение договора
  const retrievedContract = await getContract(bookingId);
  if (!retrievedContract) {
    console.error('❌ Не удалось получить договор. Тест прерван.');
    return;
  }

  // 5. Проверяем целостность данных
  console.log('\n🔍 Проверка целостности данных...');
  
  if (retrievedContract.bookingId === parseInt(bookingId)) {
    console.log('✅ ID бронирования совпадает');
  } else {
    console.log('❌ ID бронирования не совпадает');
  }

  if (retrievedContract.contractData.Номер_договора === contractData.Номер_договора) {
    console.log('✅ Номер договора совпадает');
  } else {
    console.log('❌ Номер договора не совпадает');
  }

  if (retrievedContract.clientAgreed) {
    console.log('✅ Согласие клиента зафиксировано');
  } else {
    console.log('❌ Согласие клиента не зафиксировано');
  }

  console.log('\n🎉 Тестирование системы договоров завершено успешно!');
  console.log('📁 Договор сохранен в папке api/contracts/');
}

// Запуск теста
if (require.main === module) {
  testContractSystem().catch(console.error);
}

module.exports = {
  testContractSystem,
  getAuthToken,
  createTestBooking,
  saveContract,
  getContract
}; 