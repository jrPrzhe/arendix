const http = require('http');

const API_BASE = 'http://localhost:3001/api/views';

// Тестовый ID продавца (замените на реальный из вашей базы)
const testSellerId = '550e8400-e29b-41d4-a716-446655440000';

function makeRequest(url, method = 'GET', data = null) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3001,
            path: url,
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'User-Agent': 'TestBot/1.0'
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => {
                body += chunk;
            });
            res.on('end', () => {
                try {
                    const response = {
                        status: res.statusCode,
                        headers: res.headers,
                        body: body ? JSON.parse(body) : null
                    };
                    resolve(response);
                } catch (error) {
                    resolve({
                        status: res.statusCode,
                        headers: res.headers,
                        body: body,
                        parseError: error.message
                    });
                }
            });
        });

        req.on('error', (error) => {
            reject(error);
        });

        if (data) {
            req.write(JSON.stringify(data));
        }

        req.end();
    });
}

async function testViewsEndpoints() {
    console.log('🧪 Тестируем эндпоинты просмотров...\n');

    try {
        // 1. Тест получения статистики просмотров магазина
        console.log('1️⃣ Тестируем GET /sellers/:id/views/stats');
        const sellerStatsResponse = await makeRequest(`/api/views/sellers/${testSellerId}/views/stats`);
        console.log('Статус:', sellerStatsResponse.status);
        console.log('Ответ:', JSON.stringify(sellerStatsResponse.body, null, 2));
        console.log('');

        // 2. Тест получения суммарной статистики магазина
        console.log('2️⃣ Тестируем GET /sellers/:id/stats');
        const storeStatsResponse = await makeRequest(`/api/views/sellers/${testSellerId}/stats`);
        console.log('Статус:', storeStatsResponse.status);
        console.log('Ответ:', JSON.stringify(storeStatsResponse.body, null, 2));
        console.log('');

        // 3. Тест добавления просмотра магазина
        console.log('3️⃣ Тестируем POST /sellers/:id/view');
        const addViewResponse = await makeRequest(`/api/views/sellers/${testSellerId}/view`, 'POST');
        console.log('Статус:', addViewResponse.status);
        console.log('Ответ:', JSON.stringify(addViewResponse.body, null, 2));
        console.log('');

        // 4. Тест получения топ товаров по просмотрам
        console.log('4️⃣ Тестируем GET /top/products');
        const topProductsResponse = await makeRequest('/api/views/top/products');
        console.log('Статус:', topProductsResponse.status);
        console.log('Ответ:', JSON.stringify(topProductsResponse.body, null, 2));
        console.log('');

    } catch (error) {
        console.error('❌ Ошибка тестирования:', error.message);
    }
}

// Запускаем тесты
testViewsEndpoints();
