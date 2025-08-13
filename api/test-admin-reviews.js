const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

async function testAdminReviews() {
  try {
    console.log('🧪 Тестируем API администратора для отзывов...\n');

    // Тест 1: Получение отзывов (без авторизации - должно вернуть 401)
    console.log('1️⃣ Тест получения отзывов без авторизации...');
    try {
      const response = await axios.get(`${API_BASE}/admin/reviews?limit=5`);
      console.log('❌ Ошибка: получили доступ без авторизации');
      console.log('Ответ:', response.data);
    } catch (error) {
      if (error.response?.status === 401) {
        console.log('✅ Правильно: доступ запрещен без авторизации');
      } else {
        console.log('❌ Неожиданная ошибка:', error.response?.status, error.response?.data);
      }
    }

    // Тест 2: Проверка структуры ответа (с мок-токеном)
    console.log('\n2️⃣ Тест структуры ответа с мок-токеном...');
    try {
      const response = await axios.get(`${API_BASE}/admin/reviews?limit=5`, {
        headers: {
          'Authorization': 'Bearer mock-token'
        }
      });
      console.log('❌ Ошибка: получили доступ с мок-токеном');
    } catch (error) {
      if (error.response?.status === 401) {
        console.log('✅ Правильно: мок-токен отклонен');
      } else {
        console.log('❌ Неожиданная ошибка:', error.response?.status, error.response?.data);
      }
    }

    console.log('\n🎯 Тесты завершены!');
    console.log('📝 Для полного тестирования нужно:');
    console.log('   1. Войти как администратор в frontend');
    console.log('   2. Перейти на вкладку "Отзывы"');
    console.log('   3. Проверить загрузку и отображение отзывов');

  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.message);
  }
}

testAdminReviews();
