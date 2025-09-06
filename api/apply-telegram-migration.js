const { query } = require('./src/config/database');
const fs = require('fs');
const path = require('path');

async function applyTelegramMigration() {
    console.log('🚀 Применение миграции Telegram...');
    
    try {
        // Читаем SQL файл миграции
        const migrationPath = path.join(__dirname, '..', 'database', 'migrations', '034_add_telegram_integration.sql');
        const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
        
        console.log('📖 Читаем файл миграции...');
        
        // Разбиваем SQL на отдельные запросы
        const queries = migrationSQL
            .split(';')
            .map(query => query.trim())
            .filter(query => query.length > 0 && !query.startsWith('--'));
        
        console.log(`📝 Найдено ${queries.length} SQL запросов для выполнения`);
        
        // Выполняем каждый запрос
        for (let i = 0; i < queries.length; i++) {
            const sql = queries[i];
            if (sql.trim()) {
                console.log(`⏳ Выполняем запрос ${i + 1}/${queries.length}...`);
                try {
                    await query(sql);
                    console.log(`✅ Запрос ${i + 1} выполнен успешно`);
                } catch (error) {
                    if (error.message.includes('already exists') || error.message.includes('duplicate')) {
                        console.log(`⚠️ Запрос ${i + 1} пропущен (уже существует): ${error.message}`);
                    } else {
                        throw error;
                    }
                }
            }
        }
        
        console.log('🎉 Миграция Telegram успешно применена!');
        
        // Проверяем, что таблицы созданы
        console.log('🔍 Проверяем созданные таблицы...');
        
        const tablesCheck = await query(`
            SELECT 
                table_name,
                column_name,
                data_type
            FROM information_schema.columns 
            WHERE table_name IN ('telegram_binding_codes', 'telegram_notification_logs')
            ORDER BY table_name, ordinal_position
        `);
        
        if (tablesCheck.rows.length > 0) {
            console.log('📊 Созданные таблицы и поля:');
            tablesCheck.rows.forEach(row => {
                console.log(`  - ${row.table_name}.${row.column_name} (${row.data_type})`);
            });
        }
        
        // Проверяем поля в таблице users
        const usersCheck = await query(`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'users' 
            AND column_name IN ('telegram_chat_id', 'telegram_username', 'tg_notifications_enabled')
            ORDER BY column_name
        `);
        
        if (usersCheck.rows.length > 0) {
            console.log('👤 Добавленные поля в таблице users:');
            usersCheck.rows.forEach(row => {
                console.log(`  - ${row.column_name} (${row.data_type})`);
            });
        }
        
    } catch (error) {
        console.error('❌ Ошибка при применении миграции:', error);
        process.exit(1);
    }
}

// Запускаем миграцию
applyTelegramMigration()
    .then(() => {
        console.log('✅ Миграция завершена успешно');
        process.exit(0);
    })
    .catch((error) => {
        console.error('❌ Критическая ошибка:', error);
        process.exit(1);
    });
