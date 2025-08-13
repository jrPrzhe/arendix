const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

// Тестовые данные
const testData = {
  client: {
    email: 'client@test.com',
    password: 'password123'
  },
  seller: {
    email: 'seller@test.com',
    password: 'password123'
  },
  admin: {
    email: 'admin@test.com',
    password: 'password123'
  }
};

let tokens = {};
let testProduct = null;
let testBooking = null;

// Функция для логирования
const log = (message, type = 'info') => {
  const timestamp = new Date().toISOString();
  const emoji = {
    info: 'ℹ️',
    success: '✅',
    error: '❌',
    warning: '⚠️',
    test: '🧪'
  }[type] || 'ℹ️';
  
  console.log(`${emoji} [${timestamp}] ${message}`);
};

// Функция для аутентификации
const authenticate = async (role) => {
  try {
    const credentials = testData[role];
    const response = await axios.post(`${API_BASE}/auth/login`, credentials);
    
    if (response.data.success) {
      tokens[role] = response.data.token;
      log(`Аутентификация ${role} успешна`, 'success');
      return true;
    } else {
      log(`Ошибка аутентификации ${role}: ${response.data.error}`, 'error');
      return false;
    }
  } catch (error) {
    log(`Ошибка аутентификации ${role}: ${error.message}`, 'error');
    return false;
  }
};

// Функция для создания тестового товара
const createTestProduct = async () => {
  try {
    const response = await axios.post(`${API_BASE}/seller/products`, {
      title: 'Тестовый товар для жизненного цикла',
      description: 'Товар для тестирования системы бронирований',
      price_per_day: 1000,
      category_id: '1', // Предполагаем, что категория с ID 1 существует
      pickup_address: 'Тестовый адрес',
      quantity: 5,
      available_quantity: 5
    }, {
      headers: { Authorization: `Bearer ${tokens.seller}` }
    });

    if (response.data.success) {
      testProduct = response.data.product;
      log(`Тестовый товар создан: ${testProduct.title}`, 'success');
      return true;
    } else {
      log(`Ошибка создания товара: ${response.data.error}`, 'error');
      return false;
    }
  } catch (error) {
    log(`Ошибка создания товара: ${error.message}`, 'error');
    return false;
  }
};

// Функция для создания тестового бронирования
const createTestBooking = async () => {
  try {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() + 1);
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 3);

    const response = await axios.post(`${API_BASE}/client/bookings/draft`, {
      productId: testProduct.id,
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
      quantity: 1
    }, {
      headers: { Authorization: `Bearer ${tokens.client}` }
    });

    if (response.data.success) {
      testBooking = response.data.booking;
      log(`Тестовое бронирование создано: ${testBooking.id}`, 'success');
      return true;
    } else {
      log(`Ошибка создания бронирования: ${response.data.error}`, 'error');
      return false;
    }
  } catch (error) {
    log(`Ошибка создания бронирования: ${error.message}`, 'error');
    return false;
  }
};

// Функция для тестирования изменения статуса
const testStatusChange = async (role, newStatus, expectedSuccess = true, additionalData = {}) => {
  try {
    const endpoint = role === 'client' ? 'client' : role === 'seller' ? 'seller' : 'admin';
    const response = await axios.patch(`${API_BASE}/${endpoint}/bookings/${testBooking.id}/status`, {
      status: newStatus,
      ...additionalData
    }, {
      headers: { Authorization: `Bearer ${tokens[role]}` }
    });

    if (response.data.success === expectedSuccess) {
      log(`${role} изменил статус на "${newStatus}" - ${expectedSuccess ? 'успешно' : 'неожиданно успешно'}`, 'success');
      
      if (response.data.booking) {
        log(`Новый статус: ${response.data.booking.status}`, 'info');
      }
      
      return true;
    } else {
      log(`${role} изменил статус на "${newStatus}" - ${expectedSuccess ? 'неожиданно неуспешно' : 'ожидаемо неуспешно'}`, 'warning');
      return false;
    }
  } catch (error) {
    if (expectedSuccess) {
      log(`Ошибка при изменении статуса ${role} на "${newStatus}": ${error.response?.data?.error || error.message}`, 'error');
      return false;
    } else {
      log(`${role} не смог изменить статус на "${newStatus}" (ожидаемо): ${error.response?.data?.error || error.message}`, 'success');
      return true;
    }
  }
};

// Функция для получения текущего статуса бронирования
const getCurrentStatus = async () => {
  try {
    const response = await axios.get(`${API_BASE}/client/bookings/${testBooking.id}`, {
      headers: { Authorization: `Bearer ${tokens.client}` }
    });

    if (response.data.success) {
      const currentStatus = response.data.booking.status;
      log(`Текущий статус бронирования: ${currentStatus}`, 'info');
      return currentStatus;
    }
  } catch (error) {
    log(`Ошибка получения статуса: ${error.message}`, 'error');
  }
  return null;
};

// Основная функция тестирования
const runLifecycleTests = async () => {
  log('🧪 Начинаем тестирование жизненного цикла заказа', 'test');
  
  // 1. Аутентификация всех ролей
  log('1️⃣ Аутентификация пользователей...', 'test');
  
  if (!(await authenticate('client'))) return;
  if (!(await authenticate('seller'))) return;
  if (!(await authenticate('admin'))) return;
  
  // 2. Создание тестового товара
  log('2️⃣ Создание тестового товара...', 'test');
  if (!(await createTestProduct())) return;
  
  // 3. Создание тестового бронирования
  log('3️⃣ Создание тестового бронирования...', 'test');
  if (!(await createTestBooking())) return;
  
  // 4. Тестирование жизненного цикла
  log('4️⃣ Тестирование жизненного цикла...', 'test');
  
  // 4.1 Клиент отправляет бронирование (draft -> pending)
  log('4.1️⃣ Клиент отправляет бронирование...', 'test');
  await testStatusChange('client', 'pending', true);
  await getCurrentStatus();
  
  // 4.2 Продавец отклоняет бронирование (pending -> rejected)
  log('4.2️⃣ Продавец отклоняет бронирование...', 'test');
  await testStatusChange('seller', 'rejected', true, { rejection_reason: 'Товар недоступен' });
  await getCurrentStatus();
  
  // 4.3 Клиент отменяет отклоненное бронирование (rejected -> cancelled)
  log('4.3️⃣ Клиент отменяет отклоненное бронирование...', 'test');
  await testStatusChange('client', 'cancelled', true, { cancel_reason: 'Принято решение' });
  await getCurrentStatus();
  
  // 4.4 Создаем новое бронирование для продолжения тестов
  log('4.4️⃣ Создаем новое бронирование...', 'test');
  if (!(await createTestBooking())) return;
  
  // 4.5 Клиент отправляет бронирование
  await testStatusChange('client', 'pending', true);
  await getCurrentStatus();
  
  // 4.6 Продавец подтверждает бронирование (pending -> confirmed)
  log('4.6️⃣ Продавец подтверждает бронирование...', 'test');
  await testStatusChange('seller', 'confirmed', true);
  await getCurrentStatus();
  
  // 4.7 Продавец готовит товар (confirmed -> ready)
  log('4.7️⃣ Продавец готовит товар...', 'test');
  await testStatusChange('seller', 'ready', true);
  await getCurrentStatus();
  
  // 4.8 Продавец передает товар (ready -> in_progress)
  log('4.8️⃣ Продавец передает товар...', 'test');
  await testStatusChange('seller', 'in_progress', true);
  await getCurrentStatus();
  
  // 4.9 Клиент завершает аренду (in_progress -> completed)
  log('4.9️⃣ Клиент завершает аренду...', 'test');
  await testStatusChange('client', 'completed', true);
  await getCurrentStatus();
  
  // 5. Тестирование ограничений
  log('5️⃣ Тестирование ограничений...', 'test');
  
  // 5.1 Клиент не может изменить завершенное бронирование
  log('5.1️⃣ Клиент не может изменить завершенное бронирование...', 'test');
  await testStatusChange('client', 'pending', false);
  
  // 5.2 Продавец не может изменить завершенное бронирование
  log('5.2️⃣ Продавец не может изменить завершенное бронирование...', 'test');
  await testStatusChange('seller', 'ready', false);
  
  // 5.3 Администратор может изменить статус на любой разрешенный
  log('5.3️⃣ Администратор может изменить статус...', 'test');
  await testStatusChange('admin', 'cancelled', true, { cancel_reason: 'Административная отмена' });
  await getCurrentStatus();
  
  // 6. Тестирование недопустимых переходов
  log('6️⃣ Тестирование недопустимых переходов...', 'test');
  
  // Создаем новое бронирование для тестов
  if (!(await createTestBooking())) return;
  await testStatusChange('client', 'pending', true);
  
  // 6.1 Клиент не может подтвердить свое бронирование
  log('6.1️⃣ Клиент не может подтвердить свое бронирование...', 'test');
  await testStatusChange('client', 'confirmed', false);
  
  // 6.2 Продавец не может создать черновик
  log('6.2️⃣ Продавец не может создать черновик...', 'test');
  await testStatusChange('seller', 'draft', false);
  
  log('🎉 Тестирование жизненного цикла завершено!', 'success');
};

// Запуск тестов
if (require.main === module) {
  runLifecycleTests().catch(error => {
    log(`Критическая ошибка: ${error.message}`, 'error');
    process.exit(1);
  });
}

module.exports = {
  runLifecycleTests,
  testStatusChange,
  getCurrentStatus
};
