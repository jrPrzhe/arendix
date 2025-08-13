const axios = require('axios');
const API_BASE = 'http://localhost:3001/api';

// Тестовые данные
const testSellerId = '78f58d25-f08d-4955-bb47-b8008ae07658'; // Замените на реальный ID продавца

async function testSellerSettings() {
  try {
    console.log('🔍 Тестирование API настроек магазина продавца...\n');

    // 1. Тест получения публичных настроек магазина
    console.log('1. Тест получения публичных настроек магазина:');
    try {
      const publicSettingsResponse = await axios.get(`${API_BASE}/seller-settings/${testSellerId}/public`);
      console.log('✅ Публичные настройки получены:', publicSettingsResponse.data);
    } catch (error) {
      console.log('❌ Ошибка получения публичных настроек:', error.response?.data || error.message);
    }

    // 2. Тест получения настроек категорий (требует аутентификации)
    console.log('\n2. Тест получения настроек категорий (без аутентификации):');
    try {
      const categoriesResponse = await axios.get(`${API_BASE}/seller-settings/categories`);
      console.log('✅ Настройки категорий получены:', categoriesResponse.data);
    } catch (error) {
      console.log('❌ Ошибка получения настроек категорий (ожидаемо):', error.response?.data || error.message);
    }

    // 3. Тест получения расписания (требует аутентификации)
    console.log('\n3. Тест получения расписания (без аутентификации):');
    try {
      const scheduleResponse = await axios.get(`${API_BASE}/seller-settings/schedule`);
      console.log('✅ Расписание получено:', scheduleResponse.data);
    } catch (error) {
      console.log('❌ Ошибка получения расписания (ожидаемо):', error.response?.data || error.message);
    }

    // 4. Тест получения баннера (требует аутентификации)
    console.log('\n4. Тест получения баннера (без аутентификации):');
    try {
      const bannerResponse = await axios.get(`${API_BASE}/seller-settings/banner`);
      console.log('✅ Баннер получен:', bannerResponse.data);
    } catch (error) {
      console.log('❌ Ошибка получения баннера (ожидаемо):', error.response?.data || error.message);
    }

    console.log('\n✅ Тестирование завершено!');
    console.log('\n📝 Примечания:');
    console.log('- Эндпоинты с аутентификацией возвращают 401 (ожидаемо)');
    console.log('- Публичные эндпоинты должны работать без аутентификации');
    console.log('- Для полного тестирования нужен JWT токен продавца');

  } catch (error) {
    console.error('❌ Общая ошибка:', error.message);
  }
}

// Ждем немного, чтобы сервер запустился
setTimeout(testSellerSettings, 2000); 