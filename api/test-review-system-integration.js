const axios = require('axios');

const API_BASE = 'http://localhost:3000/api';

// Тестовые данные
const testData = {
  client: {
    email: 'client@test.com',
    password: 'password123'
  },
  seller: {
    email: 'seller@test.com',
    password: 'password123'
  }
};

let clientToken = null;
let sellerToken = null;

async function testReviewSystemIntegration() {
  try {
    console.log('🚀 Тестирование интеграции системы отзывов...\n');

    // 1. Авторизация клиента
    console.log('1️⃣ Авторизация клиента...');
    const clientAuthResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: testData.client.email,
      password: testData.client.password
    });

    if (clientAuthResponse.data.success) {
      clientToken = clientAuthResponse.data.token;
      console.log('✅ Клиент авторизован');
    } else {
      console.log('❌ Ошибка авторизации клиента:', clientAuthResponse.data.error);
      return;
    }

    // 2. Авторизация продавца
    console.log('\n2️⃣ Авторизация продавца...');
    const sellerAuthResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: testData.seller.email,
      password: testData.seller.password
    });

    if (sellerAuthResponse.data.success) {
      sellerToken = sellerAuthResponse.data.token;
      console.log('✅ Продавец авторизован');
    } else {
      console.log('❌ Ошибка авторизации продавца:', sellerAuthResponse.data.error);
      return;
    }

    // 3. Проверка необходимых отзывов для клиента
    console.log('\n3️⃣ Проверка необходимых отзывов для клиента...');
    try {
      const clientRequiredReviews = await axios.get(`${API_BASE}/reviews/required`, {
        headers: { 'Authorization': `Bearer ${clientToken}` }
      });

      if (clientRequiredReviews.data.success) {
        console.log('✅ Необходимые отзывы клиента получены');
        console.log(`📋 Количество: ${clientRequiredReviews.data.requiredReviews.length}`);
        
        if (clientRequiredReviews.data.requiredReviews.length > 0) {
          clientRequiredReviews.data.requiredReviews.forEach((review, index) => {
            console.log(`   ${index + 1}. ${review.product_title} - ${review.seller_first_name} ${review.seller_last_name}`);
          });
        }
      } else {
        console.log('❌ Ошибка получения необходимых отзывов клиента:', clientRequiredReviews.data.error);
      }
    } catch (error) {
      console.log('⚠️ Ошибка получения необходимых отзывов клиента:', error.response?.data?.error || error.message);
    }

    // 4. Проверка необходимых отзывов для продавца
    console.log('\n4️⃣ Проверка необходимых отзывов для продавца...');
    try {
      const sellerRequiredReviews = await axios.get(`${API_BASE}/reviews/required`, {
        headers: { 'Authorization': `Bearer ${sellerToken}` }
      });

      if (sellerRequiredReviews.data.success) {
        console.log('✅ Необходимые отзывы продавца получены');
        console.log(`📋 Количество: ${sellerRequiredReviews.data.requiredReviews.length}`);
        
        if (sellerRequiredReviews.data.requiredReviews.length > 0) {
          sellerRequiredReviews.data.requiredReviews.forEach((review, index) => {
            console.log(`   ${index + 1}. ${review.product_title} - ${review.client_first_name} ${review.client_last_name}`);
          });
        }
      } else {
        console.log('❌ Ошибка получения необходимых отзывов продавца:', sellerRequiredReviews.data.error);
      }
    } catch (error) {
      console.log('⚠️ Ошибка получения необходимых отзывов продавца:', error.response?.data?.error || error.message);
    }

    // 5. Проверка статистики отзывов
    console.log('\n5️⃣ Проверка статистики отзывов...');
    try {
      const clientStats = await axios.get(`${API_BASE}/reviews/my/stats`, {
        headers: { 'Authorization': `Bearer ${clientToken}` }
      });

      if (clientStats.data.success) {
        console.log('✅ Статистика отзывов клиента получена');
        console.log(`📊 Общий рейтинг: ${clientStats.data.stats.average_rating || 'Нет отзывов'}`);
        console.log(`📊 Количество отзывов: ${clientStats.data.stats.total_reviews || 0}`);
      } else {
        console.log('❌ Ошибка получения статистики клиента:', clientStats.data.error);
      }
    } catch (error) {
      console.log('⚠️ Ошибка получения статистики клиента:', error.response?.data?.error || error.message);
    }

    // 6. Проверка публичных отзывов
    console.log('\n6️⃣ Проверка публичных отзывов...');
    try {
      // Получаем ID клиента из токена (в реальном приложении нужно декодировать JWT)
      const clientPublicReviews = await axios.get(`${API_BASE}/reviews/user/test-client-id`);
      
      if (clientPublicReviews.data.success) {
        console.log('✅ Публичные отзывы клиента получены');
        console.log(`📋 Количество: ${clientPublicReviews.data.reviews.length}`);
      } else {
        console.log('❌ Ошибка получения публичных отзывов клиента:', clientPublicReviews.data.error);
      }
    } catch (error) {
      console.log('⚠️ Ошибка получения публичных отзывов клиента:', error.response?.data?.error || error.message);
    }

    // 7. Проверка создания отзыва (если есть необходимые отзывы)
    console.log('\n7️⃣ Проверка создания отзыва...');
    
    let hasRequiredReviews = false;
    let testReview = null;

    // Проверяем, есть ли необходимые отзывы у клиента
    try {
      const clientReviews = await axios.get(`${API_BASE}/reviews/required`, {
        headers: { 'Authorization': `Bearer ${clientToken}` }
      });

      if (clientReviews.data.success && clientReviews.data.requiredReviews.length > 0) {
        hasRequiredReviews = true;
        testReview = clientReviews.data.requiredReviews[0];
        console.log('✅ Найден необходимый отзыв для тестирования');
      }
    } catch (error) {
      console.log('⚠️ Не удалось проверить необходимые отзывы для тестирования');
    }

    if (hasRequiredReviews && testReview) {
      try {
        const reviewData = {
          rating: 5,
          punctuality_rating: 5,
          quality_rating: 4,
          comment: 'Отличный сервис! Товар в идеальном состоянии.'
        };

        const createReviewResponse = await axios.post(
          `${API_BASE}/reviews/${testReview.booking_id}`,
          reviewData,
          {
            headers: { 'Authorization': `Bearer ${clientToken}` }
          }
        );

        if (createReviewResponse.data.success) {
          console.log('✅ Тестовый отзыв успешно создан');
          console.log(`📝 ID отзыва: ${createReviewResponse.data.review.id}`);
        } else {
          console.log('❌ Ошибка создания тестового отзыва:', createReviewResponse.data.error);
        }
      } catch (error) {
        console.log('⚠️ Ошибка создания тестового отзыва:', error.response?.data?.error || error.message);
      }
    } else {
      console.log('ℹ️ Нет необходимых отзывов для тестирования создания');
    }

    console.log('\n🎉 Тестирование интеграции системы отзывов завершено!');

  } catch (error) {
    console.error('❌ Критическая ошибка:', error.response?.data || error.message);
    if (error.response?.status) {
      console.error('📊 Статус ответа:', error.response.status);
    }
  }
}

// Запуск теста
if (require.main === module) {
  testReviewSystemIntegration();
}

module.exports = { testReviewSystemIntegration };

