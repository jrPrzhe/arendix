const { Client } = require('pg');

const client = new Client({
    host: 'localhost',
    port: 5433,
    database: 'arenda_platform',
    user: 'postgres',
    password: 'admin'
});

async function checkSpecificData() {
    try {
        await client.connect();
        console.log('🔌 Подключение к базе данных установлено');
        
        // Проверяем конкретных пользователей
        const clientId = 'a44e651c-2d32-4920-b3d0-d7733eb253f3';
        const sellerId = '4f5566fe-bf30-4b3a-866f-c34bde8414ce';
        const productId = '6616bc87-ef85-44d6-8730-e3e7e7a5d257';
        
        console.log('🔍 Проверка клиента:', clientId);
        const clientResult = await client.query('SELECT id, first_name, last_name, email, role FROM users WHERE id = $1', [clientId]);
        if (clientResult.rows.length > 0) {
            const user = clientResult.rows[0];
            console.log('✅ Клиент найден:', `${user.first_name} ${user.last_name}`, user.email, user.role);
        } else {
            console.log('❌ Клиент не найден');
        }
        
        console.log('\n🔍 Проверка продавца:', sellerId);
        const sellerResult = await client.query('SELECT id, first_name, last_name, email, role FROM users WHERE id = $1', [sellerId]);
        if (sellerResult.rows.length > 0) {
            const user = sellerResult.rows[0];
            console.log('✅ Продавец найден:', `${user.first_name} ${user.last_name}`, user.email, user.role);
        } else {
            console.log('❌ Продавец не найден');
        }
        
        console.log('\n🔍 Проверка товара:', productId);
        const productResult = await client.query('SELECT id, title FROM products WHERE id = $1', [productId]);
        if (productResult.rows.length > 0) {
            const product = productResult.rows[0];
            console.log('✅ Товар найден:', product.title);
        } else {
            console.log('❌ Товар не найден');
        }
        
    } catch (error) {
        console.error('❌ Ошибка:', error);
    } finally {
        await client.end();
    }
}

checkSpecificData();
