const http = require('http');

const BASE_URL = 'http://localhost:3001/api';

function makeRequest(path) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3001,
      path: path,
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          resolve({ status: res.statusCode, data: jsonData });
        } catch (error) {
          resolve({ status: res.statusCode, data: data });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.end();
  });
}

async function testSellerRoutes() {
  console.log('🧪 Тестирование маршрутов продавцов...\n');

  try {
    // Тест 1: Получение списка продавцов
    console.log('1️⃣ Тестирую GET /api/seller/list...');
    const listResponse = await makeRequest('/api/seller/list?sort=recommended');
    
    if (listResponse.status === 200) {
      console.log('✅ Список продавцов получен успешно');
      console.log(`   Количество продавцов: ${listResponse.data.sellers?.length || 0}`);
    } else {
      console.log('❌ Ошибка получения списка продавцов:', listResponse.data);
    }

    // Тест 2: Получение информации о продавце (используем тестовый UUID)
    const testSellerId = '92896506-1201-4518-8b43-e566132bb080';
    console.log(`\n2️⃣ Тестирую GET /api/seller/${testSellerId}...`);
    
    const sellerResponse = await makeRequest(`/api/seller/${testSellerId}`);
    
    if (sellerResponse.status === 200) {
      console.log('✅ Информация о продавце получена успешно');
      console.log(`   Имя: ${sellerResponse.data.seller?.name}`);
    } else {
      console.log('❌ Ошибка получения информации о продавце:', sellerResponse.data);
    }

    // Тест 3: Получение отзывов о продавце
    console.log(`\n3️⃣ Тестирую GET /api/seller/${testSellerId}/reviews...`);
    
    const reviewsResponse = await makeRequest(`/api/seller/${testSellerId}/reviews`);
    
    if (reviewsResponse.status === 200) {
      console.log('✅ Отзывы о продавце получены успешно');
      console.log(`   Количество отзывов: ${reviewsResponse.data.reviews?.length || 0}`);
    } else {
      console.log('❌ Ошибка получения отзывов:', reviewsResponse.data);
    }

    // Тест 4: Получение товаров продавца
    console.log(`\n4️⃣ Тестирую GET /api/seller/${testSellerId}/products?status=active...`);
    
    const productsResponse = await makeRequest(`/api/seller/${testSellerId}/products?status=active`);
    
    if (productsResponse.status === 200) {
      console.log('✅ Товары продавца получены успешно');
      console.log(`   Количество товаров: ${productsResponse.data.products?.length || 0}`);
    } else {
      console.log('❌ Ошибка получения товаров:', productsResponse.data);
    }

  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.message);
  }
}

// Запуск тестов
testSellerRoutes();
