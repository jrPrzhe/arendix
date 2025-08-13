const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

// Тестовые данные
const testData = {
  sellerEmail: '4@mail.ru',
  sellerPassword: '444444',
  bookingId: '98a021cf-2c71-425a-b777-baea80c27e22'
};

async function testReviewsSystem() {
  try {
    console.log('🔍 Тестируем систему обязательных отзывов...');
    
    // 1. Авторизация продавца
    console.log('\n1️⃣ Авторизация продавца...');
    let loginResponse;
    try {
      loginResponse = await axios.post(`${API_BASE}/auth/login`, {
        email: testData.sellerEmail,
        password: testData.sellerPassword
      });
      
      console.log('📡 Ответ сервера:', loginResponse.status, loginResponse.data);
      
      if (!loginResponse.data.token) {
        throw new Error('Ошибка авторизации продавца: токен не получен');
      }
    } catch (loginError) {
      console.error('❌ Ошибка авторизации:', loginError.response?.status, loginError.response?.data);
      throw new Error(`Ошибка авторизации: ${loginError.response?.data?.error || loginError.message}`);
    }
    
    const sellerToken = loginResponse.data.token;
    console.log('✅ Продавец авторизован, токен получен');
    
    // 2. Получаем список необходимых отзывов
    console.log('\n2️⃣ Получаем список необходимых отзывов...');
    try {
      const requiredReviewsResponse = await axios.get(`${API_BASE}/reviews/required`, {
        headers: { Authorization: `Bearer ${sellerToken}` }
      });
      
      console.log('✅ Необходимые отзывы получены:', requiredReviewsResponse.data);
      
      if (requiredReviewsResponse.data.requiredReviews.length > 0) {
        console.log(`📋 Найдено бронирований для отзыва: ${requiredReviewsResponse.data.requiredReviews.length}`);
        requiredReviewsResponse.data.requiredReviews.forEach((review, index) => {
          console.log(`   ${index + 1}. Товар: ${review.product_title}`);
          console.log(`      Клиент: ${review.client_first_name} ${review.client_last_name}`);
          console.log(`      Завершено: ${review.completed_at}`);
        });
      } else {
        console.log('ℹ️ Нет бронирований, требующих отзыва');
      }
    } catch (error) {
      console.error('❌ Ошибка получения необходимых отзывов:', error.response?.data || error.message);
    }
    
    // 3. Создаем отзыв о клиенте
    console.log('\n3️⃣ Создаем отзыв о клиенте...');
    try {
      const reviewData = {
        rating: 5, // Отлично
        punctuality_rating: 3, // Да, все было отлично
        quality_rating: 3, // Да, полностью
        comment: 'Отличный клиент! Все прошло очень хорошо, товар вернул в идеальном состоянии.'
      };
      
      const createReviewResponse = await axios.post(
        `${API_BASE}/reviews/${testData.bookingId}`,
        reviewData,
        { headers: { Authorization: `Bearer ${sellerToken}` } }
      );
      
      console.log('✅ Отзыв успешно создан:', createReviewResponse.data);
    } catch (error) {
      console.error('❌ Ошибка создания отзыва:', error.response?.data || error.message);
    }
    
    // 4. Получаем статистику отзывов продавца
    console.log('\n4️⃣ Получаем статистику отзывов продавца...');
    try {
      const statsResponse = await axios.get(`${API_BASE}/reviews/my/stats`, {
        headers: { Authorization: `Bearer ${sellerToken}` }
      });
      
      console.log('✅ Статистика отзывов получена:', statsResponse.data);
      
      const stats = statsResponse.data.stats;
      console.log(`📊 Общая статистика:`);
      console.log(`   • Всего отзывов: ${stats.total_reviews}`);
      console.log(`   • Средний рейтинг: ${stats.average_rating}`);
      console.log(`   • Средняя пунктуальность: ${stats.average_punctuality}`);
      console.log(`   • Среднее качество: ${stats.average_quality}`);
      
      if (stats.rating_distribution) {
        console.log(`   • Распределение по звездам:`);
        console.log(`     - 5 звезд: ${stats.rating_distribution.five_star}`);
        console.log(`     - 4 звезды: ${stats.rating_distribution.four_star}`);
        console.log(`     - 3 звезды: ${stats.rating_distribution.three_star}`);
        console.log(`     - 2 звезды: ${stats.rating_distribution.two_star}`);
        console.log(`     - 1 звезда: ${stats.rating_distribution.one_star}`);
      }
    } catch (error) {
      console.error('❌ Ошибка получения статистики:', error.response?.data || error.message);
    }
    
    // 5. Получаем отзывы, оставленные продавцом
    console.log('\n5️⃣ Получаем отзывы, оставленные продавцом...');
    try {
      const givenReviewsResponse = await axios.get(`${API_BASE}/reviews/my?type=given`, {
        headers: { Authorization: `Bearer ${sellerToken}` }
      });
      
      console.log('✅ Отзывы продавца получены:', givenReviewsResponse.data);
      
      if (givenReviewsResponse.data.reviews.length > 0) {
        console.log(`📋 Оставлено отзывов: ${givenReviewsResponse.data.reviews.length}`);
        givenReviewsResponse.data.reviews.forEach((review, index) => {
          console.log(`   ${index + 1}. О клиенте: ${review.reviewed_first_name} ${review.reviewed_last_name}`);
          console.log(`      Товар: ${review.product_title}`);
          console.log(`      Рейтинг: ${review.rating}/5`);
          console.log(`      Комментарий: ${review.comment}`);
        });
      } else {
        console.log('ℹ️ Продавец еще не оставил отзывов');
      }
    } catch (error) {
      console.error('❌ Ошибка получения отзывов продавца:', error.response?.data || error.message);
    }
    
    // 6. Проверяем, что отзыв больше не требуется
    console.log('\n6️⃣ Проверяем, что отзыв больше не требуется...');
    try {
      const updatedRequiredReviewsResponse = await axios.get(`${API_BASE}/reviews/required`, {
        headers: { Authorization: `Bearer ${sellerToken}` }
      });
      
      console.log('✅ Обновленный список необходимых отзывов:', updatedRequiredReviewsResponse.data);
      
      if (updatedRequiredReviewsResponse.data.requiredReviews.length === 0) {
        console.log('🎉 Все необходимые отзывы оставлены!');
      } else {
        console.log(`📋 Осталось отзывов: ${updatedRequiredReviewsResponse.data.requiredReviews.length}`);
      }
    } catch (error) {
      console.error('❌ Ошибка проверки обновленного списка:', error.response?.data || error.message);
    }
    
    console.log('\n🎉 Тестирование системы отзывов завершено!');
    
  } catch (error) {
    console.error('❌ Критическая ошибка:', error.message);
  }
}

testReviewsSystem();
