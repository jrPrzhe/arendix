const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001/api';

// Тестовые данные для входа продавца
const testSellerCredentials = {
  email: 'seller@test.com',
  password: 'password123'
};

let authToken = null;

async function loginSeller() {
  try {
    console.log('🔐 Вход продавца...');
    const response = await axios.post(`${API_BASE_URL}/auth/login`, testSellerCredentials);
    
    if (response.data.success) {
      authToken = response.data.token;
      console.log('✅ Вход успешен');
      return true;
    } else {
      console.log('❌ Ошибка входа:', response.data.error);
      return false;
    }
  } catch (error) {
    console.log('❌ Ошибка входа:', error.response?.data?.error || error.message);
    return false;
  }
}

async function testAPIEndpoint(endpoint, method = 'GET', data = null) {
  try {
    const config = {
      method,
      url: `${API_BASE_URL}${endpoint}`,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      }
    };

    if (data) {
      config.data = data;
    }

    const response = await axios(config);
    console.log(`✅ ${endpoint}:`, response.status);
    return response.data;
  } catch (error) {
    console.log(`❌ ${endpoint}:`, error.response?.status, error.response?.data?.error || error.message);
    return null;
  }
}

async function testAllSettingsEndpoints() {
  console.log('\n🧪 Тестирование API настроек продавца...\n');

  if (!await loginSeller()) {
    console.log('❌ Не удалось войти в систему');
    return;
  }

  // Тест 1: Статистика продавца
  console.log('1️⃣ Тестирование статистики продавца...');
  await testAPIEndpoint('/seller/stats');

  // Тест 2: Настройки категорий
  console.log('\n2️⃣ Тестирование настроек категорий...');
  await testAPIEndpoint('/seller-settings/categories');

  // Тест 3: Расписание работы
  console.log('\n3️⃣ Тестирование расписания работы...');
  await testAPIEndpoint('/seller-settings/schedule');

  // Тест 4: Баннер магазина
  console.log('\n4️⃣ Тестирование баннера магазина...');
  await testAPIEndpoint('/seller-settings/banner');

  // Тест 5: Геолокация
  console.log('\n5️⃣ Тестирование геолокации...');
  await testAPIEndpoint('/seller-settings/location');

  // Тест 6: Адреса магазина
  console.log('\n6️⃣ Тестирование адресов магазина...');
  await testAPIEndpoint('/seller-settings/addresses');

  console.log('\n🎯 Тестирование завершено!');
  console.log('\n📝 Если все тесты прошли успешно, API работает корректно.');
  console.log('🌐 Откройте http://localhost:3000/seller/settings для просмотра страницы настроек.');
}

// Запуск тестов
testAllSettingsEndpoints().catch(console.error);













