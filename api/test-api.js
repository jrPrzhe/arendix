const axios = require('axios');

async function testAPI() {
    try {
        console.log('🧪 Тестирование API...\n');

        const API_BASE_URL = 'http://localhost:3001';

        // Проверяем доступность API
        console.log('🔍 Проверяем доступность API...');
        const response = await axios.get(`${API_BASE_URL}/api/news`, {
            params: {
                page: 1,
                limit: 5
            },
            timeout: 5000
        });

        if (response.data.success) {
            console.log('✅ API доступен');
            console.log(`📊 Найдено новостей: ${response.data.data.news.length}`);
            
            const news = response.data.data.news;
            if (news.length > 0) {
                console.log('\n📰 Последние новости:');
                news.forEach((item, index) => {
                    console.log(`   ${index + 1}. "${item.title}" (${item.status}) - ${item.published_at || 'не опубликована'}`);
                });
            }
        } else {
            console.log('❌ API вернул ошибку:', response.data.error);
        }

    } catch (error) {
        console.error('💥 Ошибка подключения к API:', error.message);
        
        if (error.code === 'ECONNREFUSED') {
            console.log('\n💡 Возможные решения:');
            console.log('1. Убедитесь, что сервер запущен на порту 3001');
            console.log('2. Запустите сервер командой: npm start');
            console.log('3. Проверьте, что нет ошибок в логах сервера');
        } else if (error.code === 'ENOTFOUND') {
            console.log('\n💡 Возможные решения:');
            console.log('1. Проверьте правильность URL API');
            console.log('2. Убедитесь, что сервер запущен');
        }
    }
}

// Запуск теста
testAPI(); 