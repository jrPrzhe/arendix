const { query } = require('./src/config/database');

async function applyTelegramMigrationSimple() {
    console.log('🚀 Применение миграции Telegram (упрощенная версия)...');
    
    try {
        // 1. Добавляем поля в таблицу users
        console.log('1️⃣ Добавляем поля в таблицу users...');
        
        try {
            await query('ALTER TABLE users ADD COLUMN IF NOT EXISTS telegram_chat_id BIGINT');
            console.log('✅ telegram_chat_id добавлен');
        } catch (error) {
            if (error.message.includes('already exists')) {
                console.log('⚠️ telegram_chat_id уже существует');
            } else {
                throw error;
            }
        }
        
        try {
            await query('ALTER TABLE users ADD COLUMN IF NOT EXISTS telegram_username VARCHAR(255)');
            console.log('✅ telegram_username добавлен');
        } catch (error) {
            if (error.message.includes('already exists')) {
                console.log('⚠️ telegram_username уже существует');
            } else {
                throw error;
            }
        }
        
        try {
            await query('ALTER TABLE users ADD COLUMN IF NOT EXISTS tg_notifications_enabled BOOLEAN DEFAULT TRUE');
            console.log('✅ tg_notifications_enabled добавлен');
        } catch (error) {
            if (error.message.includes('already exists')) {
                console.log('⚠️ tg_notifications_enabled уже существует');
            } else {
                throw error;
            }
        }
        
        // 2. Создаем таблицу telegram_binding_codes
        console.log('2️⃣ Создаем таблицу telegram_binding_codes...');
        
        await query(`
            CREATE TABLE IF NOT EXISTS telegram_binding_codes (
                id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
                user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                code VARCHAR(6) NOT NULL,
                expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
                used BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            )
        `);
        console.log('✅ telegram_binding_codes создана');
        
        // 3. Создаем таблицу telegram_notification_logs
        console.log('3️⃣ Создаем таблицу telegram_notification_logs...');
        
        await query(`
            CREATE TABLE IF NOT EXISTS telegram_notification_logs (
                id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
                user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                chat_id BIGINT NOT NULL,
                message_text TEXT NOT NULL,
                message_type VARCHAR(50) NOT NULL,
                sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
                status VARCHAR(20) DEFAULT 'sent',
                error_message TEXT
            )
        `);
        console.log('✅ telegram_notification_logs создана');
        
        // 4. Добавляем ограничения
        console.log('4️⃣ Добавляем ограничения...');
        
        try {
            await query(`
                ALTER TABLE telegram_binding_codes 
                ADD CONSTRAINT IF NOT EXISTS telegram_binding_codes_code_check 
                CHECK (code ~ '^[0-9]{6}$')
            `);
            console.log('✅ Ограничение на код добавлено');
        } catch (error) {
            console.log('⚠️ Ограничение на код уже существует');
        }
        
        try {
            await query(`
                ALTER TABLE telegram_notification_logs 
                ADD CONSTRAINT IF NOT EXISTS telegram_notification_logs_status_check 
                CHECK (status IN ('sent', 'failed', 'delivered'))
            `);
            console.log('✅ Ограничение на статус добавлено');
        } catch (error) {
            console.log('⚠️ Ограничение на статус уже существует');
        }
        
        // 5. Создаем индексы
        console.log('5️⃣ Создаем индексы...');
        
        const indexes = [
            'CREATE INDEX IF NOT EXISTS idx_users_telegram_chat_id ON users(telegram_chat_id)',
            'CREATE INDEX IF NOT EXISTS idx_users_telegram_username ON users(telegram_username)',
            'CREATE INDEX IF NOT EXISTS idx_telegram_binding_codes_user_id ON telegram_binding_codes(user_id)',
            'CREATE INDEX IF NOT EXISTS idx_telegram_binding_codes_code ON telegram_binding_codes(code)',
            'CREATE INDEX IF NOT EXISTS idx_telegram_binding_codes_expires_at ON telegram_binding_codes(expires_at)',
            'CREATE INDEX IF NOT EXISTS idx_telegram_notification_logs_user_id ON telegram_notification_logs(user_id)',
            'CREATE INDEX IF NOT EXISTS idx_telegram_notification_logs_chat_id ON telegram_notification_logs(chat_id)',
            'CREATE INDEX IF NOT EXISTS idx_telegram_notification_logs_sent_at ON telegram_notification_logs(sent_at)'
        ];
        
        for (const indexSQL of indexes) {
            try {
                await query(indexSQL);
                console.log('✅ Индекс создан');
            } catch (error) {
                console.log('⚠️ Индекс уже существует или ошибка:', error.message);
            }
        }
        
        // 6. Создаем уникальный индекс
        console.log('6️⃣ Создаем уникальный индекс...');
        
        try {
            await query(`
                CREATE UNIQUE INDEX IF NOT EXISTS idx_users_telegram_chat_id_unique 
                ON users(telegram_chat_id) WHERE telegram_chat_id IS NOT NULL
            `);
            console.log('✅ Уникальный индекс создан');
        } catch (error) {
            console.log('⚠️ Уникальный индекс уже существует');
        }
        
        console.log('🎉 Миграция Telegram успешно применена!');
        
        // Проверяем результат
        console.log('🔍 Проверяем результат...');
        
        const tablesCheck = await query(`
            SELECT table_name FROM information_schema.tables 
            WHERE table_name IN ('telegram_binding_codes', 'telegram_notification_logs')
            ORDER BY table_name
        `);
        
        if (tablesCheck.rows.length > 0) {
            console.log('📊 Созданные таблицы:');
            tablesCheck.rows.forEach(row => {
                console.log(`  - ${row.table_name}`);
            });
        }
        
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
applyTelegramMigrationSimple()
    .then(() => {
        console.log('✅ Миграция завершена успешно');
        process.exit(0);
    })
    .catch((error) => {
        console.error('❌ Критическая ошибка:', error);
        process.exit(1);
    });
