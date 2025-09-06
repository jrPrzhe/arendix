const { Client } = require('pg');

const client = new Client({
    host: 'localhost',
    port: 5433,
    database: 'arenda_platform',
    user: 'postgres',
    password: 'admin'
});

async function checkTableStructure() {
    try {
        await client.connect();
        console.log('🔌 Подключение к базе данных установлено');
        
        // Проверяем структуру таблицы users
        const usersStructure = await client.query(`
            SELECT column_name, data_type, is_nullable 
            FROM information_schema.columns 
            WHERE table_name = 'users' 
            ORDER BY ordinal_position
        `);
        
        console.log('👥 Структура таблицы users:');
        usersStructure.rows.forEach(col => {
            console.log(`  ${col.column_name}: ${col.data_type} (${col.is_nullable === 'YES' ? 'nullable' : 'NOT NULL'})`);
        });
        
        // Проверяем структуру таблицы products
        const productsStructure = await client.query(`
            SELECT column_name, data_type, is_nullable 
            FROM information_schema.columns 
            WHERE table_name = 'products' 
            ORDER BY ordinal_position
        `);
        
        console.log('\n📦 Структура таблицы products:');
        productsStructure.rows.forEach(col => {
            console.log(`  ${col.column_name}: ${col.data_type} (${col.is_nullable === 'YES' ? 'nullable' : 'NOT NULL'})`);
        });
        
        // Проверяем структуру таблицы bookings
        const bookingsStructure = await client.query(`
            SELECT column_name, data_type, is_nullable 
            FROM information_schema.columns 
            WHERE table_name = 'bookings' 
            ORDER BY ordinal_position
        `);
        
        console.log('\n📅 Структура таблицы bookings:');
        bookingsStructure.rows.forEach(col => {
            console.log(`  ${col.column_name}: ${col.data_type} (${col.is_nullable === 'YES' ? 'nullable' : 'NOT NULL'})`);
        });
        
    } catch (error) {
        console.error('❌ Ошибка:', error);
    } finally {
        await client.end();
    }
}

checkTableStructure();
