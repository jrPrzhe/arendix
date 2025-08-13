const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

async function testReviewUpdate() {
  try {
    console.log('🧪 Тестируем обновление отзыва администратором...\n');

    // Тест 1: Попытка обновления без авторизации
    console.log('1️⃣ Тест обновления отзыва без авторизации...');
    try {
      const response = await axios.put(`${API_BASE}/admin/reviews/test-id`, {
        rating: 5,
        comment: 'Тестовый комментарий для проверки'
      });
      console.log('❌ Ошибка: получили доступ без авторизации');
    } catch (error) {
      if (error.response?.status === 401) {
        console.log('✅ Правильно: доступ запрещен без авторизации');
      } else {
        console.log('❌ Неожиданная ошибка:', error.response?.status, error.response?.data);
      }
    }

    // Тест 2: Проверка структуры запроса
    console.log('\n2️⃣ Тест структуры запроса с мок-токеном...');
    try {
      const response = await axios.put(`${API_BASE}/admin/reviews/test-id`, {
        rating: 5,
        comment: 'Тестовый комментарий для проверки'
      }, {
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
    console.log('   3. Попробовать отредактировать отзыв');
    console.log('   4. Проверить, что изменения сохранились');

  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.message);
  }
}

testReviewUpdate();
