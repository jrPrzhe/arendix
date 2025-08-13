const fetch = require('node-fetch');

const API_BASE = 'http://localhost:3001/api/views';

async function testSellerViewsEndpoints() {
    console.log('🧪 Тестируем эндпоинты просмотров магазина...\n');

    // Тестовый ID продавца (замените на реальный)
    const testSellerId = '550e8400-e29b-41d4-a716-446655440000';
    
    try {
        // 1. Тест получения статистики просмотров магазина
        console.log('1️⃣ Тестируем GET /sellers/:id/views/stats');
        const sellerStatsResponse = await fetch(`${API_BASE}/sellers/${testSellerId}/views/stats`);
        console.log('Статус:', sellerStatsResponse.status);
        
        if (sellerStatsResponse.ok) {
            const sellerStats = await sellerStatsResponse.json();
            console.log('Ответ:', JSON.stringify(sellerStats, null, 2));
        } else {
            console.log('Ошибка:', await sellerStatsResponse.text());
        }
        console.log('');

        // 2. Тест получения суммарной статистики магазина
        console.log('2️⃣ Тестируем GET /sellers/:id/stats');
        const storeStatsResponse = await fetch(`${API_BASE}/sellers/${testSellerId}/stats`);
        console.log('Статус:', storeStatsResponse.status);
        
        if (storeStatsResponse.ok) {
            const storeStats = await storeStatsResponse.json();
            console.log('Ответ:', JSON.stringify(storeStats, null, 2));
        } else {
            console.log('Ошибка:', await storeStatsResponse.text());
        }
        console.log('');

        // 3. Тест добавления просмотра магазина
        console.log('3️⃣ Тестируем POST /sellers/:id/view');
        const addViewResponse = await fetch(`${API_BASE}/sellers/${testSellerId}/view`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'User-Agent': 'TestBot/1.0'
            }
        });
        console.log('Статус:', addViewResponse.status);
        
        if (addViewResponse.ok) {
            const addViewResult = await addViewResponse.json();
            console.log('Ответ:', JSON.stringify(addViewResult, null, 2));
        } else {
            console.log('Ошибка:', await addViewResponse.text());
        }
        console.log('');

    } catch (error) {
        console.error('❌ Ошибка тестирования:', error.message);
    }
}

// Запускаем тесты
testSellerViewsEndpoints();
