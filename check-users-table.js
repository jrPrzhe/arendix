const db = require('./api/src/config/database');

async function checkUsersTable() {
    try {
        console.log('🔍 Проверяем структуру таблицы users...');
        
        // Проверяем существование таблицы
        const tableExists = await db.query(`
            SELECT EXISTS (
                SELECT FROM information_schema.tables 
                WHERE table_schema = 'public' 
                AND table_name = 'users'
            ) as table_exists
        `);
        
        if (!tableExists.rows[0].table_exists) {
            console.log('❌ Таблица users не существует!');
            return;
        }
        
        // Получаем структуру таблицы
        const structure = await db.query(`
            SELECT column_name, data_type, is_nullable
            FROM information_schema.columns 
            WHERE table_name = 'users' 
            ORDER BY ordinal_position
        `);
        
        console.log('🏗️ Структура таблицы users:');
        structure.rows.forEach(col => {
            console.log(`  - ${col.column_name}: ${col.data_type} (${col.is_nullable === 'YES' ? 'NULL' : 'NOT NULL'})`);
        });
        
        // Проверяем несколько записей
        const sampleUsers = await db.query('SELECT * FROM users LIMIT 3');
        console.log('\n👥 Примеры пользователей:');
        sampleUsers.rows.forEach((user, index) => {
            console.log(`  Пользователь ${index + 1}:`, {
                id: user.id,
                email: user.email,
                name: user.name,
                first_name: user.first_name,
                last_name: user.last_name,
                username: user.username
            });
        });
        
    } catch (error) {
        console.error('❌ Ошибка:', error.message);
    } finally {
        await db.pool.end();
    }
}

checkUsersTable();
