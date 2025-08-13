const http = require('http');

const BASE_URL = 'http://localhost:3001/api';

// Тестовый токен (замените на реальный)
const TEST_TOKEN = 'your-test-token-here';

function makeRequest(path, method = 'GET', data = null, token = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3001,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let responseData = '';
      
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(responseData);
          resolve({ status: res.statusCode, data: jsonData });
        } catch (error) {
          resolve({ status: res.statusCode, data: responseData });
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    if (data && method !== 'GET') {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

async function testSellerSettingsAPI() {
  console.log('🧪 Тестирование API настроек продавца...\n');

  try {
    // Тест 1: Проверка без токена (должен вернуть 401)
    console.log('1️⃣ Тестирую GET /api/seller-settings/categories без токена...');
    const noTokenResponse = await makeRequest('/api/seller-settings/categories');
    
    if (noTokenResponse.status === 401) {
      console.log('✅ Правильно требует аутентификацию');
    } else {
      console.log('❌ Неожиданный статус:', noTokenResponse.status);
      console.log('   Ответ:', noTokenResponse.data);
    }

    // Тест 2: Проверка с неверным токеном
    console.log('\n2️⃣ Тестирую GET /api/seller-settings/categories с неверным токеном...');
    const invalidTokenResponse = await makeRequest('/api/seller-settings/categories', 'GET', null, 'invalid-token');
    
    if (invalidTokenResponse.status === 401) {
      console.log('✅ Правильно отклоняет неверный токен');
    } else {
      console.log('❌ Неожиданный статус:', invalidTokenResponse.status);
      console.log('   Ответ:', invalidTokenResponse.data);
    }

    // Тест 3: Проверка с тестовым токеном
    console.log('\n3️⃣ Тестирую GET /api/seller-settings/categories с тестовым токеном...');
    const validTokenResponse = await makeRequest('/api/seller-settings/categories', 'GET', null, TEST_TOKEN);
    
    console.log(`   Статус: ${validTokenResponse.status}`);
    console.log('   Ответ:', validTokenResponse.data);

    // Тест 4: Проверка других маршрутов настроек
    console.log('\n4️⃣ Тестирую другие маршруты настроек...');
    
    const routes = [
      '/api/seller-settings/schedule',
      '/api/seller-settings/banner',
      '/api/seller-settings/location',
      '/api/seller-settings/addresses'
    ];

    for (const route of routes) {
      console.log(`   Тестирую ${route}...`);
      const response = await makeRequest(route, 'GET', null, TEST_TOKEN);
      console.log(`     Статус: ${response.status}`);
      if (response.status !== 200) {
        console.log(`     Ошибка: ${response.data.error || response.data}`);
      }
    }

  } catch (error) {
    console.error('❌ Ошибка тестирования:', error.message);
  }
}

// Запуск тестов
testSellerSettingsAPI();
