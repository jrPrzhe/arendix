const { Client } = require('pg');

const client = new Client({
    host: 'localhost',
    port: 5433,
    database: 'arenda_platform',
    user: 'postgres',
    password: 'admin'
});

async function checkUsers() {
    try {
        await client.connect();
        console.log('🔌 Подключение к базе данных установлено');
        
        // Проверяем пользователей
        const usersResult = await client.query('SELECT id, first_name, last_name, email, role FROM users LIMIT 10');
        console.log('👥 Пользователи в базе:');
        usersResult.rows.forEach(user => {
            const fullName = `${user.first_name} ${user.last_name}`.trim();
            console.log(`  ID: ${user.id}, Имя: ${fullName}, Email: ${user.email}, Роль: ${user.role}`);
        });
        
        // Проверяем товары
        const productsResult = await client.query('SELECT id, title FROM products LIMIT 5');
        console.log('\n📦 Товары в базе:');
        productsResult.rows.forEach(product => {
            console.log(`  ID: ${product.id}, Название: ${product.title}`);
        });
        
        // Проверяем бронирования
        const bookingsResult = await client.query('SELECT id, client_id, seller_id, product_id FROM bookings LIMIT 5');
        console.log('\n📅 Бронирования в базе:');
        bookingsResult.rows.forEach(booking => {
            console.log(`  ID: ${booking.id}, Клиент: ${booking.client_id}, Продавец: ${booking.seller_id}, Товар: ${booking.product_id}`);
        });
        
    } catch (error) {
        console.error('❌ Ошибка:', error);
    } finally {
        await client.end();
    }
}

checkUsers();
