const axios = require('axios');

async function simpleTest() {
    try {
        console.log('🧪 Простой тест API...');
        
        // Сначала проверим статус
        console.log('📡 Проверка статуса API...');
        const statusResponse = await axios.get('http://localhost:3001/api/notification-integration/status');
        console.log('✅ Статус API:', statusResponse.data.success);
        
        // Теперь попробуем отправить тестовое уведомление
        console.log('\n📤 Отправка тестового уведомления...');
        
        const testData = {
            booking_id: 'TEST-12345',
            client_id: 'a44e651c-2d32-4920-b3d0-d7733eb253f3',
            seller_id: '4f5566fe-bf30-4b3a-866f-c34bde8414ce',
            product_id: '6616bc87-ef85-44d6-8730-e3e7e7a5d257'
        };
        
        console.log('📋 Тестовые данные:', testData);
        
        const response = await axios.post('http://localhost:3001/api/notification-integration/booking-created', testData);
        console.log('✅ Успешно! Ответ:', response.data);
        
    } catch (error) {
        console.error('❌ Ошибка:', error.response?.data || error.message);
        if (error.response) {
            console.error('📊 Статус:', error.response.status);
            console.error('📋 Заголовки:', error.response.headers);
        }
    }
    
    console.log('🏁 Тест завершен');
}

simpleTest();
